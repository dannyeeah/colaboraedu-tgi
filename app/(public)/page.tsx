
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";

interface featureProps {
  title: string;
  description: string;
  icon: string;
  href?: string;
}

const features: featureProps[] = [
  {
    title: "Cursos abrangentes",
    description:
      "Acesse uma ampla variedade de cursos cuidadosamente selecionados e elaborados.",
    icon: "🎓",
    href: "/courses",
  },
  {
    title: "Aprendizagem interativa",
    description:
      "Engaje-se com conteúdo interativo, questionários e tarefas para aprimorar sua experiência de aprendizado.",
    icon: "🧩",
  },
  {
    title: "Apoio Comunitário",
    description:
      "Junte-se a uma comunidade vibrante de alunos e instrutores para colaborar e compartilhar conhecimento.",
    icon: "👥",
  },
  {
    title: "Acompanhamento do progresso",
    description:
      "Acompanhe seu progresso e suas conquistas com análises detalhadas e um painel personalizado.",
    icon: "📊",
  },
];

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <>
      <section className="relative py-20">
        <div className="flex flex-col items-center text-center space-y-8">
          <Badge variant="outline">
            O futuro online da educação
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Eleve sua experiência de aprendizado
          </h1>

          <p className="max-w-175 text-muted-foreground md:text-xl">
            Descubra uma nova forma de aprender com nosso sistema de gestão de
            aprendizagem moderno e interativo. Acesse cursos de alta qualidade a
            qualquer hora e em qualquer lugar.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Link
              className={buttonVariants({
                size: "lg",
              })}
              href="/courses"
            >
              Explore os cursos
            </Link>

            {!session && (
              <Link
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                })}
                href="/login"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="mb-12" aria-labelledby="creator-info-title">
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col items-start justify-between gap-5 pt-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <CardTitle id="creator-info-title" className="text-2xl">
                {session?.user.videoCreator
                  ? "Seu perfil de criador está ativado"
                  : "Compartilhe o que você sabe"}
              </CardTitle>
              <p className="max-w-3xl text-muted-foreground">
                {session?.user.videoCreator
                  ? "Você já pode criar cursos e vídeos. Acesse seu perfil para gerenciar suas informações."
                  : "Você também pode criar cursos e vídeos no ColaboraEdu. Entre na sua conta, acesse seu perfil e habilite a opção de criação de cursos."}
              </p>
            </div>
            <Link
              className={buttonVariants({
                variant: "outline",
                className: "shrink-0",
              })}
              href={session ? "/profile" : "/login"}
            >
              {session ? "Acessar meu perfil" : "Entrar ou criar conta"}
            </Link>
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-32">
        {features.map((feature, index) => {
          const card = (
            <Card className="h-full transition-all duration-200 hover:shadow-lg">
              <CardHeader>
                <div className="mb-4 text-lg">{feature.icon}</div>
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>

              <CardContent>
                <p className="text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          );

          return feature.href ? (
            <Link
              key={index}
              href={feature.href}
              className="block rounded-xl transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {card}
            </Link>
          ) : (
            <div key={index}>{card}</div>
          );
        })}
      </section>
    </>
  );
}
