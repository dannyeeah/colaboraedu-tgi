
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";

export async function getIndividualCourse(slug: string) {
  const course = await prisma.course.findFirst({
    where: {
      slug,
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
    select: {
      id: true,
      title: true,
      description: true,
      fileKey: true,
      duration: true,
      level: true,
      category: true,
      smallDescription: true,
      user: {
        select: {
          id: true,
          name: true,
        },
      },
      chapter: {
        select: {
          id: true,
          title: true,
          lessons: {
            select: {
              id: true,
              title: true,
            },
            orderBy: {
              position: "asc",
            },
          },
        },
        orderBy: {
          position: "asc",
        },
      },
    },
  });

  if (!course) {
    return notFound();
  }

  return course;
}
