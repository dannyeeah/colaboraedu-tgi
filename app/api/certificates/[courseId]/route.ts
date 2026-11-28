import PDFDocument from "pdfkit";
import { auth } from "@/lib/auth";
import { issueCertificate } from "@/app/data/certificates/issue-certificate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteProps = {
  params: Promise<{
    courseId: string;
  }>;
};

type CertificateData = Awaited<
  ReturnType<typeof issueCertificate>
>;

async function gerarPDF(
  certificado: CertificateData,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 0,
      info: {
        Title: "Certificado de Conclusão - ColaboraEdu",
        Author: "ColaboraEdu",
        Subject: certificado.courseTitle,
      },
    });

    const partes: Buffer[] = [];

    doc.on("data", (parte: Buffer) => {
      partes.push(parte);
    });

    doc.on("end", () => {
      resolve(Buffer.concat(partes));
    });

    doc.on("error", reject);

    const largura = doc.page.width;
    const altura = doc.page.height;

    const azul = "#1E2545";
    const roxo = "#635BDB";
    const cinza = "#64748B";

    const margem = 65;
    const larguraTexto = largura - margem * 2;

    const formatarData = (data: Date) =>
      new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "America/Sao_Paulo",
      }).format(data);

    // Fundo.

    doc
      .rect(0, 0, largura, altura)
      .fill("#F7F8FF");

    // Moldura externa.

    doc
      .lineWidth(4)
      .rect(20, 20, largura - 40, altura - 40)
      .stroke(azul);

    // Moldura interna.

    doc
      .lineWidth(1)
      .rect(30, 30, largura - 60, altura - 60)
      .stroke(roxo);

    // Identidade visual.

    doc
      .font("Helvetica-Bold")
      .fontSize(24)
      .fillColor(roxo)
      .text("ColaboraEdu", margem, 65, {
        width: larguraTexto,
        align: "center",
      });

    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor(cinza)
      .text(
        "Plataforma colaborativa de ensino",
        margem,
        98,
        {
          width: larguraTexto,
          align: "center",
        },
      );

    // Título.

    doc
      .font("Helvetica-Bold")
      .fontSize(32)
      .fillColor(azul)
      .text(
        "CERTIFICADO DE CONCLUSÃO",
        margem,
        145,
        {
          width: larguraTexto,
          align: "center",
        },
      );

    doc
      .moveTo(largura / 2 - 100, 190)
      .lineTo(largura / 2 + 100, 190)
      .lineWidth(2)
      .stroke(roxo);

    // Nome do estudante.

    doc
      .font("Helvetica")
      .fontSize(15)
      .fillColor(cinza)
      .text("Certificamos que", margem, 215, {
        width: larguraTexto,
        align: "center",
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(26)
      .fillColor(azul)
      .text(
        certificado.studentName,
        margem,
        245,
        {
          width: larguraTexto,
          height: 65,
          align: "center",
          ellipsis: true,
        },
      );

    doc
      .font("Helvetica")
      .fontSize(15)
      .fillColor(cinza)
      .text(
        "concluiu com êxito todas as aulas do curso",
        margem,
        315,
        {
          width: larguraTexto,
          align: "center",
        },
      );

    // Nome do curso.

    doc
      .font("Helvetica-Bold")
      .fontSize(23)
      .fillColor(roxo)
      .text(
        certificado.courseTitle,
        margem,
        345,
        {
          width: larguraTexto,
          height: 60,
          align: "center",
          ellipsis: true,
        },
      );

    // Carga horária e conclusão.

    const unidade =
      certificado.duration === 1 ? "hora" : "horas";

    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor(azul)
      .text(
        `Carga horária: ${certificado.duration} ${unidade}`,
        margem,
        415,
        {
          width: larguraTexto,
          align: "center",
        },
      );

    doc
      .fontSize(12)
      .text(
        `Concluído em ${formatarData(certificado.completedAt)}`,
        margem,
        440,
        {
          width: larguraTexto,
          align: "center",
        },
      );

    // Identificação institucional.

    doc
      .moveTo(largura / 2 - 110, 490)
      .lineTo(largura / 2 + 110, 490)
      .lineWidth(1)
      .stroke(azul);

    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor(azul)
      .text(
        "Equipe ColaboraEdu",
        margem,
        500,
        {
          width: larguraTexto,
          align: "center",
        },
      );

    // Identificação do certificado.

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(cinza)
      .text(
        `Código de identificação: ${certificado.code}`,
        margem,
        535,
        {
          width: larguraTexto,
          align: "center",
        },
      );

    doc
      .fontSize(9)
      .text(
        `Emitido em ${formatarData(certificado.issuedAt)}`,
        margem,
        550,
        {
          width: larguraTexto,
          align: "center",
        },
      );

    doc.end();
  });
}

export async function GET(
  req: Request,
  { params }: RouteProps,
) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return Response.json(
        { erro: "Entre na sua conta para emitir o certificado." },
        { status: 401 },
      );
    }

    const { courseId } = await params;

    if (!courseId || courseId.length > 128) {
      return Response.json(
        { erro: "Curso inválido." },
        { status: 400 },
      );
    }

    let certificado: CertificateData;

    try {
      certificado = await issueCertificate(
        session.user.id,
        courseId,
      );
    } catch (error) {
      const errosPermitidos = [
        "Usuário sem permissão.",
        "Você precisa estar matriculado neste curso.",
        "Curso indisponível.",
        "Este curso ainda não possui aulas.",
        "Conclua todas as aulas para emitir o certificado.",
        "Não foi possível identificar a data de conclusão.",
      ];

      if (
        error instanceof Error &&
        errosPermitidos.includes(error.message)
      ) {
        return Response.json(
          { erro: error.message },
          { status: 403 },
        );
      }

      throw error;
    }

    const pdf = await gerarPDF(certificado);

    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          `attachment; filename="certificado-colaboraedu-${certificado.code}.pdf"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    console.error(
      "Falha na geração do certificado ColaboraEdu.",
    );

    return Response.json(
      { erro: "Não foi possível gerar o certificado." },
      { status: 500 },
    );
  }
}