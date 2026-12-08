
import { requireUser } from "@/app/data/user/require-user";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { ArrowLeft, BookOpen, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ReportProfileButton } from "./_components/ReportProfileButton";
type PageProps = {
  params: Promise<{
    userId: string;
  }>;
};

export default async function PublicProfilePage({
  params,
}: PageProps) {
  const session = await requireUser();
  const { userId } = await params;

  if (session.user.id === userId) {
    redirect("/profile");
  }

  const user = await prisma.user.findFirst({
  where: {
    id: userId,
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
    select: {
      id: true,
      name: true,
      image: true,
      bio: true,
      videoCreator: true,
      courses: {
        where: {
          status: "Published",
        },
        select: {
          id: true,
          title: true,
          slug: true,
          smallDescription: true,
          duration: true,
          level: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  const isCreator =
    user.videoCreator || user.courses.length > 0;

  const levelLabels: Record<string, string> = {
    Beginner: "Iniciante",
    Intermediate: "Intermediário",
    Advanced: "Avançado",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Link
        href="/courses"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Voltar para cursos
      </Link>

      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Perfil de {user.name}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Conheça este membro da comunidade ColaboraEdu.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-2xl font-semibold text-primary-foreground">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={`Foto de ${user.name}`}
                    className="size-full object-cover"
                  />
                ) : (
                  initials || <UserRound className="size-8" />
                )}
              </div>

              <div className="min-w-0 space-y-2">
                <CardTitle className="break-words text-xl">
                  {user.name}
                </CardTitle>

                <Badge variant="secondary">
                  {isCreator
                    ? "Criador de conteúdo"
                    : "Estudante"}
                </Badge>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div>
              <h2 className="mb-2 font-semibold">
                Sobre
              </h2>

              <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                {user.bio?.trim() ||
                  "Este usuário ainda não adicionou uma biografia."}
              </p>
            </div>

            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <BookOpen className="size-4" />
                <span className="text-sm">
                  Cursos publicados
                </span>
              </div>


<p className="mt-2 text-2xl font-semibold">
  {user.courses.length}
</p>
</div>

<ReportProfileButton
  reportedUserId={user.id}
  reportedUserName={user.name}
  courses={user.courses.map((course) => ({
    id: course.id,
    title: course.title,
  }))}
/>

</CardContent>
</Card>


        <Card>
          <CardHeader>
            <CardTitle>Cursos publicados</CardTitle>
            <CardDescription>
              Explore os conteúdos disponibilizados por{" "}
              {user.name}.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {user.courses.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-12 text-center">
                <BookOpen className="size-10 text-muted-foreground" />

                <p className="text-sm text-muted-foreground">
                  Este usuário ainda não possui cursos publicados.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {user.courses.map((course) => (
                  <Link
                    key={course.id}
                    href={`/courses/${course.slug}`}
                    className="block rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                  >
                    <h3 className="font-semibold">
                      {course.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {course.smallDescription}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant="secondary">
                        {levelLabels[course.level] ??
                          course.level}
                      </Badge>

                      <Badge variant="outline">
                        {course.duration} horas
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
