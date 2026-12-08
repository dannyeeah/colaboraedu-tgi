
import "server-only";
import { prisma } from "@/lib/db";
import { activeUserFilter } from "@/lib/user-suspension";
export async function getStudentCourse(courseId: string) {
  const curso = await prisma.course.findFirst({
    where: {
  id: courseId,
  status: "Published",
  user: activeUserFilter(),
},
    select: {
      id: true,
      title: true,
      description: true,
      smallDescription: true,
      level: true,
      category: true,
      chapter: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          title: true,
          position: true,
          lessons: {
            orderBy: {
              position: "asc",
            },
            select: {
              id: true,
              title: true,
              description: true,
              thumbnailKey: true,
              videoKey: true,
              position: true,
            },
          },
        },
      },
    },
  });

  return curso;
}
