"use server";

import { requireCourseManager } from "@/app/data/admin/require-course-manager";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zodSchemas";

export async function CreateCourse(
  data: CourseSchemaType,
): Promise<ApiResponse> {
  const session = await requireCourseManager();
  try {
    const validation = courseSchema.safeParse(data);

    if (!validation.success) {
      return {
        status: "error",
        message: "Dados inválidos",
      };
    }

    await prisma.course.create({
      data: {
        ...validation.data,
        userId: session.user.id,
      },
    });

    return {
      status: "success",
      message: "Course created succesfully",
    };
  } catch (error) {
    console.log(error);
    return {
      status: "error",
      message:
        "Não foi possível criar o curso. Verifique os dados e tente novamente.",
    };
  }
}
