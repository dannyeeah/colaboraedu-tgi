import * as z from "zod";

export const courseCategories = [
  "Health & Fitness",
  "Development",
  "Design",
  "Marketing",
  "Business",
  "Productivity",
];

export const courseLevels = ["Beginner", "Intermediate", "Advanced"] as const;

export const courseStatus = ["Draft", "Published", "Archived"] as const;

export const courseSchema = z.object({
  title: z.string().min(1, "Título é obrigatório."),
  description: z.string().min(1, "Descrição é obrigatória."),
  fileKey: z.string().min(1, "A imagem de capa é obrigatória."),
  duration: z.number().positive("A duração deve ser maior que zero."),
  level: z.enum(courseLevels),
  category: z.string().min(1, "Categoria é obrigatória."),
  status: z.enum(courseStatus),
  slug: z.string().min(1, "Slug é obrigatório."),
  smallDescription: z.string().min(1, "Resumo curto é obrigatório."),
});

export const chapterSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),
  courseId: z.string().min(1, "id do curso inválido"),
});

export const lessonSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),
  courseId: z.string().min(1, "id do curso inválido"),
  chapterId: z.string().min(1, "id do capítulo inválido"),
  description: z
    .string()
    .min(3, "A descrição deve ter pelo menos 3 caracteres")
    .optional(),
  thumbnailKey: z.string().optional(),
  videoKey: z.string().optional(),
});

export const passwordSchema = z
  .string()
  .min(7, "A senha deve ter mais de 6 caracteres.")
  .max(128, "A senha deve ter no máximo 128 caracteres.");

export const passwordWithConfirmationSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "A confirmação deve ser igual à senha informada.",
    path: ["confirmPassword"],
  });

export const passwordCredentialsSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) =>
      data.confirmPassword === undefined ||
      data.password === data.confirmPassword,
    {
      message: "A confirmação deve ser igual à senha informada.",
      path: ["confirmPassword"],
    }
  );

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres.")
    .max(80, "O nome deve ter no máximo 80 caracteres."),
  bio: z
    .string()
    .trim()
    .max(300, "A descrição deve ter no máximo 300 caracteres."),
  videoCreator: z.boolean(),
});

export type CourseSchemaType = z.infer<typeof courseSchema>;
export type ChapterSchemaType = z.infer<typeof chapterSchema>;
export type LessonSchemaType = z.infer<typeof lessonSchema>;
export type PasswordCredentialsSchemaType = z.infer<
  typeof passwordCredentialsSchema
>;
