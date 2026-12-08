import "server-only";
import { prisma } from "@/lib/db";
import { activeUserFilter } from "@/lib/user-suspension";

export async function getStudentCourses() {
  return prisma.course.findMany({
    where: {
  status: "Published",
  user: activeUserFilter(),
},
    select: {
      id: true,
      title: true,
      smallDescription: true,
      level: true,
      category: true,
    },
    orderBy: {
      title: "asc",
    },
  });
}