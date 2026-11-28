"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authClient } from "@/lib/auth-client";
import { Loader2, RefreshCw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

function VerifyRequestForm() {
  const router = useRouter();
  const params = useSearchParams();

  const email = params.get("email")?.trim() ?? "";

  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(60);

  const [emailPending, startTransition] = useTransition();
  const [resendPending, startResendTransition] = useTransition();

  const isOtpCompleted = /^\d{6}$/.test(otp);
  const isPending = emailPending || resendPending;

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  function verifyOtp() {
    if (!email || !isOtpCompleted || isPending) return;

    startTransition(async () => {
      await authClient.signIn.emailOtp({
        email,
        otp,
        fetchOptions: {
          onSuccess: () => {
            toast.success("E-mail verificado com sucesso!");
            router.replace("/login");
            router.refresh();
          },
          onError: () => {
            toast.error(
              "Código inválido ou expirado. Verifique e tente novamente."
            );
          },
        },
      });
    });
  }

  function resendOtp() {
    if (!email || countdown > 0 || isPending) return;

    startResendTransition(async () => {
      await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
        fetchOptions: {
          onSuccess: () => {
            setOtp("");
            setCountdown(60);

            toast.success(
              "Novo código de verificação solicitado com sucesso!"
            );
          },
          onError: () => {
            toast.error(
              "Não foi possível reenviar o código. Tente novamente."
            );
          },
        },
      });
    });
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return (
      <Card className="w-full mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">
            E-mail não identificado
          </CardTitle>

          <CardDescription>
            Volte à tela de login e informe um endereço de e-mail válido.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Button
            className="w-full"
            onClick={() => router.replace("/login")}
          >
            Voltar ao login
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">
          Verifique seu e-mail
        </CardTitle>

        <CardDescription>
          Solicitamos o envio de um código de verificação para:
        </CardDescription>

        <p className="break-all text-sm font-medium text-foreground">
          {email}
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            verifyOtp();
          }}
        >
          <div className="flex flex-col items-center space-y-3">
            <InputOTP
              value={otp}
              onChange={(value) =>
                setOtp(value.replace(/\D/g, ""))
              }
              maxLength={6}
              disabled={isPending}
              aria-label="Código de verificação de seis dígitos"
              className="gap-2"
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>

              <InputOTPSeparator className="mx-2" />

              <InputOTPGroup>
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>

            <p className="text-center text-sm text-muted-foreground">
              Digite o código de seis dígitos recebido por e-mail.
            </p>
          </div>

          <Button
            type="submit"
            disabled={isPending || !isOtpCompleted}
            className="w-full"
          >
            {emailPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Verificando código...</span>
              </>
            ) : (
              "Verificar código"
            )}
          </Button>
        </form>

        <div className="space-y-3 border-t pt-4 text-center">
          <p className="text-sm text-muted-foreground">
            Não recebeu o código? Verifique também sua caixa de spam.
          </p>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={resendOtp}
            disabled={isPending || countdown > 0}
          >
            {resendPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Reenviando...
              </>
            ) : (
              <>
                <RefreshCw className="size-4" />

                {countdown > 0
                  ? `Reenviar código em ${countdown}s`
                  : "Reenviar código"}
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={isPending}
            onClick={() => router.replace("/login")}
          >
            Alterar endereço de e-mail
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifyRequest() {
  return (
    <Suspense
      fallback={
        <Card className="w-full mx-auto">
          <CardContent className="flex items-center justify-center gap-2 py-8">
            <Loader2 className="size-5 animate-spin" />
            Carregando...
          </CardContent>
        </Card>
      }
    >
      <VerifyRequestForm />
    </Suspense>
  );
}