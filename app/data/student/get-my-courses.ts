
import "server-only";

import { prisma } from "@/lib/db";
import { requireStudent } from "./require-student";
import { activeUserFilter } from "@/lib/user-suspension";

export async function getMyCourses() {
  const session = await requireStudent();

  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId: session.user.id,
      status: "Active",
      course: {
        status: "Published",
        user: activeUserFilter(),
      },
    },
    include: {
      course: {
        include: {
          chapter: {
            include: {
              lessons: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return enrollments;
}
