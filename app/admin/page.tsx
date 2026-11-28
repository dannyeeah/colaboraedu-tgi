import { prisma } from "@/lib/db";
import { requireAdmin } from "@/app/data/admin/require-admin";
import {
  BookOpenIcon,
  UsersIcon,
  ClipboardListIcon,
  CheckCircleIcon,
} from "lucide-react";

export default async function AdminIndexPage() {
  const session = await requireAdmin();

  const isSuperAdmin = session.user.role === "superadmin";

  const filtroCursos = isSuperAdmin
    ? {}
    : { userId: session.user.id };

  const [
    totalCursos,
    totalUsuarios,
    matriculasAtivas,
    cursosComAulas,
  ] = await Promise.all([
    prisma.course.count({
      where: filtroCursos,
    }),

    isSuperAdmin
      ? prisma.user.count()
      : prisma.user.count({
          where: {
            role: "user",
            enrollments: {
              some: {
                status: "Active",
                course: filtroCursos,
              },
            },
          },
        }),

    prisma.enrollment.count({
      where: {
        status: "Active",
        course: filtroCursos,
      },
    }),

    prisma.course.count({
      where: {
        ...filtroCursos,
        chapter: {
          some: {
            lessons: {
              some: {},
            },
          },
        },
      },
    }),
  ]);

  const indicadores = [
    {
      titulo: "Total de Cursos",
      valor: totalCursos,
      icon: BookOpenIcon,
    },
    {
      titulo: isSuperAdmin
        ? "Usuários Cadastrados"
        : "Estudantes Matriculados",
      valor: totalUsuarios,
      icon: UsersIcon,
    },
    {
      titulo: "Matrículas Ativas",
      valor: matriculasAtivas,
      icon: ClipboardListIcon,
    },
    {
      titulo: "Cursos com Aulas",
      valor: cursosComAulas,
      icon: CheckCircleIcon,
    },
  ];

  return (
    <main className="space-y-8 px-4 py-8 lg:px-6">
      <div>
        <h1 className="text-3xl font-bold">
          {isSuperAdmin
            ? "Painel Administrativo"
            : "Painel do Professor"}
        </h1>

        <p className="mt-2 text-muted-foreground">
          {isSuperAdmin
            ? "Acompanhe os principais indicadores do ColaboraEdu."
            : "Acompanhe os indicadores dos seus cursos e estudantes."}
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {indicadores.map((indicador) => {
          const Icon = indicador.icon;

          return (
            <div
              key={indicador.titulo}
              className="rounded-xl border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                  {indicador.titulo}
                </p>

                <Icon className="size-5 shrink-0 text-muted-foreground" />
              </div>

              <p className="mt-4 text-3xl font-bold">
                {indicador.valor}
              </p>
            </div>
          );
        })}
      </section>
    </main>
  );
}