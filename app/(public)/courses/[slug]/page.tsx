
import { getIndividualCourse } from "@/app/data/course/get-course";
import Link from "next/link";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { getCourseProgress } from "@/app/data/student/get-course-progress";
import { CourseProgress } from "./_components/CourseProgress";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { EnrollCourseButton } from "./_components/EnrollCourseButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import {
  getCourseCategoryLabel,
  getCourseLevelLabel,
} from "@/lib/course-labels";
import {
  ChartBarIcon,
  ChevronDown,
  ClockIcon,
  Play,
  ShapesIcon,
  BookOpen,
  UserRound,
} from "lucide-react";
import Image from "next/image";

type Params = Promise<{ slug: string }>;

export default async function SlugPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  const course = await getIndividualCourse(slug);

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const enrollment = session
    ? await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: session.user.id,
            courseId: course.id,
          },
        },
      })
    : null;

  const matriculaAtiva = enrollment?.status === "Active";

  const podeEstudar =
    session?.user.role === "user" ||
    session?.user.role === "admin" ||
    session?.user.role === "superadmin";

  const progresso =
    podeEstudar && matriculaAtiva
      ? await getCourseProgress(course.id)
      : null;

  const totalCapitulos = course.chapter.length;

  const totalAulas = course.chapter.reduce(
    (total, chapter) => total + chapter.lessons.length,
    0,
  );

  return (
    <div className="mx-auto mt-5 w-full max-w-5xl pb-12">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl shadow-lg">
        <Image
          src={`https://utfs.io/f/${course.fileKey}`}
          alt={`Imagem de capa do curso ${course.title}`}
          fill
          className="object-cover"
          priority
          sizes="(max-width: 768px) 100vw, 1024px"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
      </div>

      <div className="mt-8 space-y-6">
        <div className="space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            {course.title}
          </h1>

          <p className="text-lg text-muted-foreground leading-relaxed">
            {course.smallDescription}
          </p>


{/* Autor do curso */}
<div className="flex items-center gap-3">
  {course.user ? (
    <Link
      href={`/profile/${encodeURIComponent(course.user.id)}`}
      title={`Ver perfil de ${course.user.name}`}
      aria-label={`Ver perfil de ${course.user.name}`}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 transition hover:ring-2 hover:ring-primary hover:ring-offset-2"
    >
      <UserRound className="size-5 text-primary" />
    </Link>
  ) : (
    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
      <UserRound className="size-5 text-primary" />
    </div>
  )}

  <div className="min-w-0">
    <p className="text-xs text-muted-foreground">
      Publicado por
    </p>

    {course.user ? (
      <Link
        href={`/profile/${encodeURIComponent(course.user.id)}`}
        title={`Ver perfil de ${course.user.name}`}
        className="break-words text-sm font-semibold text-primary transition-colors hover:underline"
      >
        {course.user.name}
      </Link>
    ) : (
      <p className="text-sm font-semibold text-foreground">
        Autor não informado
      </p>
    )}
  </div>
</div>

        </div>

        <div className="flex flex-wrap gap-3">
          <Badge className="flex items-center gap-1 px-3 py-1">
            <ChartBarIcon className="size-4" />

            <span>
              {getCourseLevelLabel(course.level)}
            </span>
          </Badge>

          <Badge className="flex items-center gap-1 px-3 py-1">
            <ShapesIcon className="size-4" />

            <span>
              {getCourseCategoryLabel(course.category)}
            </span>
          </Badge>

          <Badge className="flex items-center gap-1 px-3 py-1">
            <ClockIcon className="size-4" />

            <span>
              {course.duration}{" "}
              {course.duration === 1 ? "hora" : "horas"}
            </span>
          </Badge>
        </div>

        {session && podeEstudar && (
          <div className="mt-6 max-w-sm">
            <EnrollCourseButton
              courseId={course.id}
              enrolled={matriculaAtiva}
            />
          </div>
        )}

        {progresso && (
          <CourseProgress
            totalLessons={progresso.totalLessons}
            completedLessons={progresso.completedLessons}
            percentage={progresso.percentage}
          />
        )}

        {!session && (
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">
              <Link
                href="/login"
                className="font-medium text-primary underline"
              >
                Entre na sua conta
              </Link>{" "}
              para se matricular neste curso e acompanhar
              seu progresso de aprendizado.
            </p>
          </div>
        )}

        <Separator className="my-8" />

        <div className="space-y-6">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Descrição do curso
          </h2>

          <RenderDescription
            json={JSON.parse(course.description)}
          />
        </div>
      </div>

      <div className="mt-12 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Conteúdo do curso
          </h2>

          <p className="text-sm text-muted-foreground">
            {totalCapitulos}{" "}
            {totalCapitulos === 1 ? "capítulo" : "capítulos"}
            {" · "}
            {totalAulas}{" "}
            {totalAulas === 1 ? "aula" : "aulas"}
          </p>
        </div>

        {totalCapitulos === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-12 text-center">
            <div className="mb-4 rounded-full bg-primary/10 p-4">
              <BookOpen className="size-8 text-primary" />
            </div>

            <h3 className="text-lg font-semibold">
              Conteúdo em preparação
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Este curso ainda não possui capítulos cadastrados.
              Volte em breve para conferir as novidades.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {course.chapter.map((chapter, index) => (
              <Collapsible
                key={chapter.id}
                defaultOpen={index === 0}
              >
                <Card className="overflow-hidden border-2 p-0 gap-0 transition-all duration-200 hover:shadow-md">
                  <CollapsibleTrigger className="group w-full">
                    <CardContent className="p-4 sm:p-6 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-4">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                            {index + 1}
                          </div>

                          <div className="text-left">
                            <h3 className="text-lg sm:text-xl font-semibold">
                              {chapter.title}
                            </h3>

                            <p className="mt-1 text-sm text-muted-foreground">
                              {chapter.lessons.length}{" "}
                              {chapter.lessons.length === 1
                                ? "aula"
                                : "aulas"}
                            </p>
                          </div>
                        </div>

                        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                      </div>
                    </CardContent>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <div className="border-t bg-muted/20">
                      <div className="space-y-3 p-4 sm:p-6">
                        {chapter.lessons.length === 0 ? (
                          <p className="text-sm text-muted-foreground">
                            Nenhuma aula cadastrada neste capítulo.
                          </p>
                        ) : (
                          chapter.lessons.map(
                            (lesson, lessonIndex) => (
                              <Link
                                key={lesson.id}
                                href={`/courses/${slug}/lessons/${lesson.id}`}
                                className="group flex items-center gap-4 rounded-lg p-3 transition-colors hover:bg-accent"
                              >
                                <div className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-primary/20 bg-background">
                                  <Play className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                                </div>

                                <div className="flex-1">
                                  <p className="text-sm font-medium">
                                    {lesson.title}
                                  </p>

                                  <p className="mt-1 text-xs text-muted-foreground">
                                    Aula {lessonIndex + 1}
                                  </p>
                                </div>
                              </Link>
                            ),
                          )
                        )}
                      </div>
                    </div>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
