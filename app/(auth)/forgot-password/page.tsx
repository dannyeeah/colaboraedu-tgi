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
import { authClient } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  function requestReset() {
    startTransition(async () => {
      await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: "/reset-password",
        fetchOptions: {
          onSuccess: () => setSent(true),
          onError: () => {
            toast.error("Não foi possível solicitar a redefinição. Tente novamente.");
          },
        },
      });
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Redefinir senha</CardTitle>
        <CardDescription>
          Informe seu e-mail para receber um link de redefinição de senha.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-4">
        {sent ? (
          <>
            <p className="text-sm text-muted-foreground">
              Se houver uma conta com esse e-mail, você receberá um link para
              redefinir sua senha.
            </p>
            <Button asChild className="w-full">
              <Link href="/login">Voltar ao login</Link>
            </Button>
          </>
        ) : (
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              requestReset();
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={pending}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                "Enviar link de redefinição"
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
