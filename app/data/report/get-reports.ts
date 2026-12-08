
import "server-only";

import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/app/data/admin/require-superadmin";
import type { Prisma } from "@/lib/generated/prisma/client";
import { z } from "zod";

const filtersSchema = z.object({
  search: z.string().trim().max(200).optional(),

  status: z.enum([
    "all",
    "Pending",
    "UnderReview",
    "Resolved",
    "Rejected",
  ]).optional(),

  reason: z.enum([
    "all",
    "InappropriateContent",
    "Harassment",
    "Discrimination",
    "Spam",
    "CopyrightViolation",
    "Fraud",
    "Other",
  ]).optional(),
});

export async function getReports(filters: unknown = {}) {
  await requireSuperAdmin();

  const validation = filtersSchema.safeParse(filters);

  if (!validation.success) {
    throw new Error("Filtros de denúncias inválidos.");
  }

  const {
    search,
    status,
    reason,
  } = validation.data;

  const where: Prisma.ReportWhereInput = {};

  // Filtrar por status
  if (status && status !== "all") {
    where.status = status;
  }

  // Filtrar por motivo
  if (reason && reason !== "all") {
    where.reason = reason;
  }

  // Pesquisar usuários ou cursos
  if (search) {
    where.OR = [
      {
        reportedUser: {
          is: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
      {
        reportedUser: {
          is: {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
      {
        reporter: {
          is: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
      {
        reporter: {
          is: {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
      {
        course: {
          is: {
            title: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
    ];
  }

  const reports = await prisma.report.findMany({
    where,

    select: {
      id: true,
      reason: true,
      description: true,
      status: true,
      adminNotes: true,
      createdAt: true,
      updatedAt: true,
      reviewedAt: true,

      reporter: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },

      reportedUser: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          banned: true,
          banReason: true,
          banExpires: true,
        },
      },

      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
        },
      },

      reviewedBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  return reports;
}

export type ReportType = Awaited<
  ReturnType<typeof getReports>
>[number];
