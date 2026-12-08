
"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { z } from "zod";
import { Prisma } from "@/lib/generated/prisma/client";

const reportSchema = z.object({
  reportedUserId: z.string().trim().min(1).max(128),

  courseId: z.string().trim().min(1).max(128).optional(),

  reason: z.enum([
    "InappropriateContent",
    "Harassment",
    "Discrimination",
    "Spam",
    "CopyrightViolation",
    "Fraud",
    "Other",
  ]),

  description: z
    .string()
    .trim()
    .min(10, "Descreva o ocorrido com pelo menos 10 caracteres.")
    .max(1000, "A descrição deve ter até 1000 caracteres."),
});

export async function createReport(input: unknown) {
  try {
    // 1. Verificar autenticação
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return {
        success: false,
        message: "Você precisa estar autenticado para denunciar.",
      };
    }

    // 2. Validar os dados recebidos
    const validation = reportSchema.safeParse(input);

    if (!validation.success) {
      return {
        success: false,
        message:
          validation.error.issues[0]?.message ??
          "Dados da denúncia inválidos.",
      };
    }

    const {
      reportedUserId,
      courseId,
      reason,
      description,
    } = validation.data;

    const reporterId = session.user.id;

    // 3. Impedir autodenúncia
    if (reporterId === reportedUserId) {
      return {
        success: false,
        message: "Você não pode denunciar a própria conta.",
      };
    }

    return await prisma.$transaction(
      async (tx) => {
        // 4. Consultar o denunciante no banco
        const reporter = await tx.user.findUnique({
          where: {
            id: reporterId,
          },
          select: {
            id: true,
            banned: true,
            banExpires: true,
          },
        });

        if (!reporter) {
          return {
            success: false,
            message: "Usuário não encontrado.",
          };
        }

        const isBanned =
          reporter.banned === true &&
          (
            !reporter.banExpires ||
            reporter.banExpires > new Date()
          );

        if (isBanned) {
          return {
            success: false,
            message: "Contas suspensas não podem realizar denúncias.",
          };
        }

        // 5. Verificar o usuário denunciado
        const reportedUser = await tx.user.findUnique({
          where: {
            id: reportedUserId,
          },
          select: {
            id: true,
          },
        });

        if (!reportedUser) {
          return {
            success: false,
            message: "O usuário denunciado não foi encontrado.",
          };
        }

        // 6. Validar o curso, quando informado
        if (courseId) {
          const course = await tx.course.findFirst({
            where: {
              id: courseId,
              userId: reportedUserId,
              status: "Published",
            },
            select: {
              id: true,
            },
          });

          if (!course) {
            return {
              success: false,
              message: "O curso informado é inválido ou indisponível.",
            };
          }
        }

        // 7. Impedir denúncias duplicadas em aberto
        const existingReport = await tx.report.findFirst({
          where: {
            reporterId,
            reportedUserId,
            courseId: courseId ?? null,
            reason,
            status: {
              in: ["Pending", "UnderReview"],
            },
          },
          select: {
            id: true,
          },
        });

        if (existingReport) {
          return {
            success: false,
            message:
              "Você já possui uma denúncia em aberto sobre esse conteúdo.",
          };
        }

        // 8. Limitar denúncias nas últimas 24 horas
        const last24Hours = new Date(
          Date.now() - 24 * 60 * 60 * 1000
        );

        const recentReports = await tx.report.count({
          where: {
            reporterId,
            createdAt: {
              gte: last24Hours,
            },
          },
        });

        if (recentReports >= 5) {
          return {
            success: false,
            message:
              "Você atingiu o limite de denúncias nas últimas 24 horas.",
          };
        }

        // 9. Registrar a denúncia
        await tx.report.create({
          data: {
            reporterId,
            reportedUserId,
            courseId: courseId ?? null,
            reason,
            description,
            status: "Pending",
          },
        });

        return {
          success: true,
          message:
            "Denúncia enviada com sucesso! Nossa equipe analisará o caso.",
        };
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.Serializable,
      }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return {
        success: false,
        message:
          "Houve um conflito ao registrar a denúncia. Tente novamente.",
      };
    }
console.error("Erro ao registrar denúncia:", error);
    return {
      success: false,
      message:
        "Não foi possível enviar a denúncia. Tente novamente mais tarde.",
    };
  }
}
