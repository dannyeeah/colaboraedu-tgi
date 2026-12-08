
import { prisma } from "@/lib/db";

export async function getAllCourses() {
  await new Promise((resolver) => setTimeout(resolver, 2000));

  const data = await prisma.course.findMany({
    where: {
      status: "Published",
      user: {
        OR: [
          { banned: false },
          { banned: null },
          {
            banned: true,
            banExpires: {
              lte: new Date(),
            },
          },
        ],
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      title: true,
      smallDescription: true,
      slug: true,
      fileKey: true,
      id: true,
      level: true,
      duration: true,
      category: true,
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return data;
}

export type PublicCourseType = Awaited<
  ReturnType<typeof getAllCourses>
>[0];
