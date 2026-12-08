
import "server-only";

import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/app/data/admin/require-superadmin";

export async function getReportStats() {
  await requireSuperAdmin();

  const groupedReports = await prisma.report.groupBy({
    by: ["status"],
    _count: {
      _all: true,
    },
  });

  const counts = {
    Pending: 0,
    UnderReview: 0,
    Resolved: 0,
    Rejected: 0,
  };

  for (const item of groupedReports) {
    counts[item.status] = item._count._all;
  }

  return {
    total:
      counts.Pending +
      counts.UnderReview +
      counts.Resolved +
      counts.Rejected,

    pending: counts.Pending,
    underReview: counts.UnderReview,
    resolved: counts.Resolved,
    rejected: counts.Rejected,
  };
}
