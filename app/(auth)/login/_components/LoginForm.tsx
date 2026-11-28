"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";
import { Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SiGithub } from "react-icons/si";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();

  const [githubPending, startGithubTransition] = useTransition();
  const [googlePending, startGoogleTransition] = useTransition();
  const [emailPending, startEmailTransition] = useTransition();

  const [email, setEmail] = useState("");

  const isPending = githubPending || googlePending || emailPending;

  async function signInWithGithub() {
    startGithubTransition(async () => {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/login",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Redirecionando para o GitHub...");
          },
          onError: () => {
            toast.error(
              "Não foi possível entrar com o GitHub. Tente novamente."
            );
          },
        },
      });
    });
  }

  async function signInWithGoogle() {
    startGoogleTransition(async () => {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/login",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Redirecionando para o Google...");
          },
          onError: () => {
            toast.error(
              "Não foi possível entrar com o Google. Tente novamente."
            );
          },
        },
      });
    });
  }

  function signInWithEmail() {
    const emailValidado = email.trim();

    if (!emailValidado) {
      toast.error("Informe seu endereço de e-mail.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(emailValidado)) {
      toast.error("Informe um endereço de e-mail válido.");
      return;
    }

    startEmailTransition(async () => {
      await authClient.emailOtp.sendVerificationOtp({
        email: emailValidado,
        type: "sign-in",
        fetchOptions: {
          onSuccess: () => {
            toast.success(
              "Código de verificação solicitado com sucesso!"
            );

            router.push(
              `/verify-request?email=${encodeURIComponent(emailValidado)}`
            );
          },
          onError: () => {
            toast.error(
              "Não foi possível enviar o código. Tente novamente."
            );
          },
        },
      });
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">
          Boas-vindas ao ColaboraEdu!
        </CardTitle>

        <CardDescription>
          Entre ou crie sua conta utilizando o Google, GitHub ou e-mail.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2">
          <Button
            disabled={isPending}
            onClick={signInWithGithub}
            className="w-full flex items-center justify-center gap-2"
            variant="outline"
          >
            {githubPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Aguarde...</span>
              </>
            ) : (
              <>
                <SiGithub className="size-4 shrink-0" />
                GitHub
              </>
            )}
          </Button>

          <Button
            disabled={isPending}
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-2"
            variant="outline"
          >
            {googlePending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Aguarde...</span>
              </>
            ) : (
              <>
                <FcGoogle className="size-4 shrink-0" />
                Google
              </>
            )}
          </Button>
        </div>

        <div className="flex w-full items-center justify-center gap-4">
          <Separator className="flex-1" />

          <span className="text-muted-foreground font-bold text-xs">
            Ou continue com
          </span>

          <Separator className="flex-1" />
        </div>

        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            signInWithEmail();
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="email">E-mail</Label>

            <Input
              id="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              placeholder="seuemail@exemplo.com"
              autoComplete="email"
              disabled={isPending}
              required
            />
          </div>

          <Button type="submit" disabled={isPending}>
            {emailPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Enviando código...</span>
              </>
            ) : (
              <>
                <Send className="size-4" />
                <span>Continuar com e-mail</span>
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}