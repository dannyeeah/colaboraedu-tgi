import "server-only";
import { activeUserFilter } from "@/lib/user-suspension";
import { prisma } from "@/lib/db";

export async function issueCertificate(
  userId: string,
  courseId: string,
) {
  return prisma.$transaction(async (tx) => {
    // Verifica o usuário.

    const usuario = await tx.user.findUnique({
      where: {
        id: userId,
      },
      select: {
  id: true,
  name: true,
  role: true,
  banned: true,
  banExpires: true,
},
    });

    if (
  !usuario ||
  (
    usuario.banned === true &&
    (
      usuario.banExpires === null ||
      usuario.banExpires.getTime() > Date.now()
    )
  ) ||
  !["user", "admin", "superadmin"].includes(
    usuario.role ?? "",
  )
) {
  throw new Error("Usuário sem permissão.");
}

    // Retorna o certificado caso já tenha sido emitido.

    const certificadoExistente =
      await tx.certificate.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId,
          },
        },
      });

    if (certificadoExistente) {
      return certificadoExistente;
    }

    // Verifica a matrícula ativa.

    const matricula = await tx.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      select: {
        status: true,
      },
    });

    if (matricula?.status !== "Active") {
      throw new Error(
        "Você precisa estar matriculado neste curso.",
      );
    }

    // Consulta o curso e suas aulas.

    const curso = await tx.course.findFirst({
  where: {
    id: courseId,
    status: "Published",
    user: activeUserFilter(),
  },
      select: {
        id: true,
        title: true,
        duration: true,
        status: true,
        chapter: {
          select: {
            lessons: {
              select: {
                id: true,
              },
            },
          },
        },
      },
    });

    if (!curso || curso.status !== "Published") {
      throw new Error("Curso indisponível.");
    }

    const aulas = curso.chapter.flatMap(
      (capitulo) => capitulo.lessons,
    );

    const totalAulas = aulas.length;

    if (totalAulas === 0) {
      throw new Error(
        "Este curso ainda não possui aulas.",
      );
    }

    // Verifica todas as aulas concluídas.

    const aulasConcluidas =
      await tx.lessonProgress.findMany({
        where: {
          userId,
          completed: true,
          lessonId: {
            in: aulas.map((aula) => aula.id),
          },
        },
        select: {
          lessonId: true,
          completedAt: true,
        },
      });

    if (aulasConcluidas.length !== totalAulas) {
      throw new Error(
        "Conclua todas as aulas para emitir o certificado.",
      );
    }

    // Identifica a data real de conclusão.

    const datasConclusao = aulasConcluidas
      .map((aula) => aula.completedAt)
      .filter((data): data is Date => data !== null);

    if (datasConclusao.length !== totalAulas) {
      throw new Error(
        "Não foi possível identificar a data de conclusão.",
      );
    }

    const dataConclusao = new Date(
      Math.max(
        ...datasConclusao.map((data) => data.getTime()),
      ),
    );

    // Emite o certificado sem duplicidade.

    const certificado = await tx.certificate.upsert({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      update: {},
      create: {
        userId,
        courseId,
        studentName: usuario.name,
        courseTitle: curso.title,
        duration: curso.duration,
        completedAt: dataConclusao,
      },
    });

    return certificado;
  });
}