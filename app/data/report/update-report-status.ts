
"use server";

import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/app/data/admin/require-superadmin";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const updateReportSchema = z.object({
  reportId: z.string().trim().min(1).max(128),

  status: z.enum([
    "UnderReview",
    "Resolved",
    "Rejected",
  ]),

  adminNotes: z
    .string()
    .trim()
    .max(2000, "As observações devem ter até 2000 caracteres.")
    .optional(),
});

export async function updateReportStatus(input: unknown) {
  // Verificar permissão antes de executar qualquer alteração
  const session = await requireSuperAdmin();

  const validation = updateReportSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message:
        validation.error.issues[0]?.message ??
        "Dados inválidos.",
    };
  }

  const {
    reportId,
    status,
    adminNotes,
  } = validation.data;

  try {
    // Buscar a denúncia
    const report = await prisma.report.findUnique({
      where: {
        id: reportId,
      },
      select: {
        id: true,
        status: true,
        adminNotes: true,
        updatedAt: true,
      },
    });

    if (!report) {
      return {
        success: false,
        message: "Denúncia não encontrada.",
      };
    }

    // Impedir alterações em denúncias finalizadas
    if (
      report.status === "Resolved" ||
      report.status === "Rejected"
    ) {
      return {
        success: false,
        message: "Esta denúncia já foi finalizada.",
      };
    }

    // Impedir finalização antes de iniciar a análise
    if (
      report.status === "Pending" &&
      status !== "UnderReview"
    ) {
      return {
        success: false,
        message: "Inicie a análise antes de finalizar a denúncia.",
      };
    }

    const notes =
      adminNotes ?? report.adminNotes ?? "";

    // Exigir justificativa ao finalizar
    if (
      (status === "Resolved" ||
        status === "Rejected") &&
      notes.trim().length < 10
    ) {
      return {
        success: false,
        message:
          "Informe uma justificativa com pelo menos 10 caracteres.",
      };
    }

    // Atualizar somente se a denúncia não tiver sido
    // modificada por outro administrador
    const updatedReport = await prisma.report.updateMany({
      where: {
        id: reportId,
        status: report.status,
        updatedAt: report.updatedAt,
      },

      data: {
        status,
        adminNotes: notes || null,
        reviewedById: session.user.id,
        reviewedAt: new Date(),
      },
    });

    if (updatedReport.count === 0) {
      return {
        success: false,
        message:
          "Esta denúncia foi alterada recentemente. Atualize a página.",
      };
    }

    revalidatePath("/admin/reports");

    const messages = {
      UnderReview: "Denúncia em análise.",
      Resolved: "Denúncia resolvida com sucesso.",
      Rejected: "Denúncia rejeitada com sucesso.",
    };

    return {
      success: true,
      message: messages[status],
    };
  } catch (error) {
    console.error(
      "Erro ao atualizar status da denúncia:",
      error
    );

    return {
      success: false,
      message:
        "Não foi possível atualizar a denúncia. Tente novamente.",
    };
  }
}
