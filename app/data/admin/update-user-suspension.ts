
"use server";

import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "./require-superadmin";
import { isUserSuspended } from "@/lib/user-suspension";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const suspensionSchema = z.discriminatedUnion("action", [
  z.object({
    reportId: z.string().trim().min(1).max(128),
    action: z.literal("suspend"),
    reason: z.string().trim().min(10).max(1000),
    duration: z.enum(["1", "7", "15", "30", "indefinite"]),
  }),
  z.object({
    reportId: z.string().trim().min(1).max(128),
    action: z.literal("reactivate"),
  }),
]);

export async function updateUserSuspension(input: unknown) {
  const session = await requireSuperAdmin();

  const parsed = suspensionSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Dados inválidos. Verifique as informações.",
    };
  }

  const data = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const administrator = await tx.user.findUnique({
        where: {
          id: session.user.id,
        },
        select: {
          role: true,
          banned: true,
          banExpires: true,
        },
      });

      if (
        !administrator ||
        administrator.role !== "superadmin" ||
        isUserSuspended(administrator)
      ) {
        throw new Error("Você não possui permissão.");
      }

      const report = await tx.report.findUnique({
        where: {
          id: data.reportId,
        },
        select: {
          status: true,
          reportedUser: {
            select: {
              id: true,
              role: true,
              banned: true,
              banExpires: true,
            },
          },
        },
      });

      const target = report?.reportedUser;

      if (!report || !target) {
        throw new Error("Usuário denunciado não encontrado.");
      }

      if (
        target.id === session.user.id ||
        target.role === "superadmin"
      ) {
        throw new Error(
          "O perfil de um superadministrador é protegido."
        );
      }

      if (data.action === "suspend") {
        if (
          report.status !== "UnderReview" &&
          report.status !== "Resolved"
        ) {
          throw new Error(
            "A denúncia precisa ser analisada antes da suspensão."
          );
        }

        if (isUserSuspended(target)) {
          throw new Error("Este perfil já está suspenso.");
        }

        const banExpires =
          data.duration === "indefinite"
            ? null
            : new Date(
                Date.now() +
                  Number(data.duration) * 24 * 60 * 60 * 1000
              );

        const updated = await tx.user.updateMany({
          where: {
            id: target.id,
            role: target.role,
            banned: target.banned,
            banExpires: target.banExpires,
          },
          data: {
            banned: true,
            banReason: data.reason,
            banExpires,
          },
        });

        if (updated.count !== 1) {
          throw new Error(
            "O perfil foi alterado. Atualize a página."
          );
        }

        await tx.session.deleteMany({
          where: {
            userId: target.id,
          },
        });

        return {
          success: true,
          message: "Perfil suspenso com sucesso!",
          userId: target.id,
        };
      }

      if (target.banned !== true) {
        throw new Error("Este perfil já está ativo.");
      }

      const updated = await tx.user.updateMany({
        where: {
          id: target.id,
          role: target.role,
          banned: target.banned,
          banExpires: target.banExpires,
        },
        data: {
          banned: false,
          banReason: null,
          banExpires: null,
        },
      });

      if (updated.count !== 1) {
        throw new Error(
          "O perfil foi alterado. Atualize a página."
        );
      }

      return {
        success: true,
        message: "Perfil reativado com sucesso!",
        userId: target.id,
      };
    }, {
      isolationLevel: "Serializable",
    });

    revalidatePath("/admin/reports");
    revalidatePath("/admin/users");
    revalidatePath("/courses", "layout");
    revalidatePath("/student", "layout");
    revalidatePath("/profile");
    revalidatePath(`/profile/${result.userId}`);

    return {
      success: result.success,
      message: result.message,
    };
  } catch (error) {
    console.error("Erro ao atualizar suspensão:", error);

    const message =
      error instanceof Error &&
      !("code" in error)
        ? error.message
        : "Não foi possível atualizar o perfil. Tente novamente.";

    return {
      success: false,
      message,
    };
  }
}
