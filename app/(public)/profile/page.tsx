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
import Link from "next/link";
import { ProfileForm } from "./_components/ProfileForm";

export default async function ProfilePage() {
  const session = await requireUser();
  const [enrolledCourseCount, createdCourses] = await Promise.all([
    prisma.enrollment.count({
      where: {
        userId: session.user.id,
        status: "Active",
        course: {
          status: "Published",
        },
      },
    }),
    prisma.course.findMany({
      where: {
        userId: session.user.id,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Meu perfil</h1>
        <p className="mt-2 text-muted-foreground">
          Gerencie as informações que aparecem na sua conta.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)] lg:justify-between lg:gap-16 xl:gap-24">
        <ProfileForm
          name={session.user.name}
          email={session.user.email}
          image={session.user.image ?? ""}
          bio={session.user.bio ?? ""}
          videoCreator={session.user.videoCreator === true}
        />

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Canais que sigo</CardTitle>
              <CardDescription>
                Canais que você acompanha aparecerão aqui.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                A funcionalidade de seguir canais ainda não está disponível.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cursos</CardTitle>
              <CardDescription>
                Sua atividade de inscrição e criação de cursos.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">
                    Inscrições ativas
                  </p>
                  <p className="mt-1 text-2xl font-semibold">
                    {enrolledCourseCount}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">
                    Cursos criados
                  </p>
                  <p className="mt-1 text-2xl font-semibold">
                    {createdCourses.length}
                  </p>
                </div>
              </div>

              <div>
                <h2 className="mb-3 text-sm font-semibold">Meus cursos</h2>
                {createdCourses.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Você ainda não criou nenhum curso.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {createdCourses.map((course) => {
                      const statusLabel =
                        course.status === "Published"
                          ? "Publicado"
                          : course.status === "Archived"
                            ? "Arquivado"
                            : "Rascunho";

                      return (
                        <li
                          key={course.id}
                          className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            {course.status === "Published" ? (
                              <Link
                                href={`/courses/${course.slug}`}
                                className="font-medium hover:text-primary hover:underline"
                              >
                                {course.title}
                              </Link>
                            ) : (
                              <p className="font-medium">{course.title}</p>
                            )}
                            <p className="mt-1 text-xs text-muted-foreground">
                              Criado em{" "}
                              {course.createdAt.toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                          <Badge variant="secondary">{statusLabel}</Badge>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
