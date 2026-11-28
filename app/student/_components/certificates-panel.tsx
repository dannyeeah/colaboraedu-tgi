import "server-only";

import { prisma } from "@/lib/db";
import { Award, Download } from "lucide-react";

type CertificatesPanelProps = {
  userId: string;
  completedCourses: {
    id: string;
    title: string;
  }[];
};

export async function CertificatesPanel({
  userId,
  completedCourses,
}: CertificatesPanelProps) {
  const certificados = await prisma.certificate.findMany({
    where: {
      userId,
    },
    orderBy: {
      issuedAt: "desc",
    },
  });

  const cursos = new Map<
    string,
    {
      id: string;
      title: string;
      emitido: boolean;
    }
  >();

  for (const certificado of certificados) {
    cursos.set(certificado.courseId, {
      id: certificado.courseId,
      title: certificado.courseTitle,
      emitido: true,
    });
  }

  for (const curso of completedCourses) {
    if (!cursos.has(curso.id)) {
      cursos.set(curso.id, {
        ...curso,
        emitido: false,
      });
    }
  }

  const certificadosDisponiveis = Array.from(
    cursos.values(),
  );

  return (
    <section className="colabora-card mt-8">
      <div className="flex items-center gap-3">
        <Award className="h-7 w-7 text-primary" />

        <h2 className="text-2xl font-bold">
          Meus Certificados
        </h2>
      </div>

      <p className="mt-2 text-muted-foreground">
        Celebre suas conquistas e comprove seus
        conhecimentos com os certificados ColaboraEdu.
      </p>

      {certificadosDisponiveis.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed p-8 text-center">
          <Award className="mx-auto h-12 w-12 text-muted-foreground" />

          <h3 className="mt-4 font-semibold">
            Nenhum certificado disponível
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Conclua todas as aulas de um curso para
            conquistar seu certificado de conclusão.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {certificadosDisponiveis.map((curso) => (
            <div
              key={curso.id}
              className="flex flex-col rounded-2xl border bg-card p-5"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-3">
                  <Award className="h-7 w-7 text-primary" />
                </div>

                <div>
                  <h3 className="font-semibold">
                    {curso.title}
                  </h3>

                  <p className="mt-1 text-sm font-medium text-emerald-600">
                    {curso.emitido
                      ? "Certificado emitido"
                      : "Disponível para emissão"}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-muted-foreground">
                Certificado de conclusão de curso
              </p>

              <div className="mt-auto pt-5">
                <a
                  href={`/api/certificates/${curso.id}`}
                  download
                  className="colabora-button inline-flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Baixar certificado
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}