import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center">
      <Link
        href="/"
        className={buttonVariants({
          variant: "outline",
          className: "absolute top-4 left-4",
        })}
      >
        <ArrowLeft className="size-4" />
        Voltar
      </Link>

      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          className="flex items-center justify-center gap-2 self-center font-medium"
          href="/"
        >
          ColaboraEdu
        </Link>

        {children}

        <div className="text-balance text-center text-xs text-muted-foreground">
          Ao continuar, você concorda com nossos{" "}
          <span className="hover:text-primary hover:underline">
            Termos de Uso
          </span>{" "}
          e com nossa{" "}
          <span className="hover:text-primary hover:underline">
            Política de Privacidade
          </span>
          .
        </div>
      </div>
    </div>
  );
}