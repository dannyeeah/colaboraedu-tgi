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
import type { ErrorContext } from "better-auth/client";
import {
  passwordCredentialsSchema,
  type PasswordCredentialsSchemaType,
} from "@/lib/zodSchemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useState, useTransition } from "react";
import { SiGithub } from "react-icons/si";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, touchedFields, isSubmitted },
  } = useForm<PasswordCredentialsSchemaType>({
    resolver: zodResolver(passwordCredentialsSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldUnregister: true,
    defaultValues: { password: "" },
  });
  const passwordError =
    touchedFields.password || isSubmitted ? errors.password : undefined;
  const confirmPasswordError =
    touchedFields.confirmPassword || isSubmitted
      ? errors.confirmPassword
      : undefined;

  const [githubPending, startGithubTransition] = useTransition();
  const [googlePending, startGoogleTransition] = useTransition();
  const [emailPending, startEmailTransition] = useTransition();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const isPending = githubPending || googlePending || emailPending;

  async function signInWithGithub() {
    startGithubTransition(async () => {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/",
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
        callbackURL: "/",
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

  function signInWithEmail({ password }: PasswordCredentialsSchemaType) {
    const emailAddress = email.trim();

    if (isSignUp && !name.trim()) {
      toast.error("Informe seu nome.");
      return;
    }

    startEmailTransition(async () => {
      const fetchOptions = {
        onSuccess: () => {
          toast.success(
            isSignUp ? "Conta criada com sucesso!" : "Login realizado com sucesso!"
          );
          router.replace("/");
          router.refresh();
        },
        onError: ({ error }: ErrorContext) => {
          const errorCode = error.error?.code ?? error.code;
          const errorMessage = error.error?.message ?? error.message;
          const isDuplicateEmail =
            errorCode === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" ||
            errorCode === "USER_ALREADY_EXISTS" ||
            (typeof errorMessage === "string" &&
              /user already exists|email already exists|email is already registered/i.test(
                errorMessage
              ));

          if (isSignUp && isDuplicateEmail) {
            setEmailError(
              "Este e-mail já está cadastrado. Faça login ou use outro endereço."
            );
            return;
          }

          toast.error(
            isSignUp
              ? "Não foi possível criar a conta. Verifique os dados e tente novamente."
              : "E-mail ou senha incorretos."
          );
        },
      };

      if (isSignUp) {
        await authClient.signUp.email({
          name: name.trim(),
          email: emailAddress,
          password,
          callbackURL: "/",
          fetchOptions,
        });
        return;
      }

      await authClient.signIn.email({
        email: emailAddress,
        password,
        callbackURL: "/",
        fetchOptions,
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
          Entre ou crie sua conta utilizando o Google, GitHub ou e-mail e senha.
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
          onSubmit={handleSubmit(signInWithEmail)}
        >
          {isSignUp && (
            <div className="grid gap-2">
              <Label htmlFor="name">Nome</Label>

              <Input
                id="name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                type="text"
                autoComplete="name"
                disabled={isPending}
                required
              />
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="email">E-mail</Label>

            <Input
              id="email"
              name="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (emailError) {
                  setEmailError(undefined);
                }
              }}
              type="email"
              placeholder="seuemail@exemplo.com"
              autoComplete="email"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "email-error" : undefined}
              disabled={isPending}
              required
            />
            {emailError && (
              <p
                id="email-error"
                className="text-sm text-destructive"
                role="alert"
              >
                {emailError}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <Input
                {...register("password")}
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                className="pr-10"
                aria-invalid={Boolean(passwordError)}
                aria-describedby={
                  passwordError ? "password-error" : undefined
                }
                aria-required="true"
                disabled={isPending}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {passwordError && (
              <p
                id="password-error"
                className="text-sm text-destructive"
                role="alert"
              >
                {passwordError.message}
              </p>
            )}
          </div>

          {isSignUp && (
            <div className="grid gap-2">
              <Label htmlFor="confirm-password">Confirme a senha</Label>
              <div className="relative">
                <Input
                  {...register("confirmPassword")}
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="pr-10"
                  aria-invalid={Boolean(confirmPasswordError)}
                  aria-describedby={
                    confirmPasswordError ? "confirm-password-error" : undefined
                  }
                  aria-required="true"
                  disabled={isPending}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showConfirmPassword
                      ? "Ocultar confirmação de senha"
                      : "Mostrar confirmação de senha"
                  }
                  aria-pressed={showConfirmPassword}
                  onClick={() =>
                    setShowConfirmPassword((visible) => !visible)
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {confirmPasswordError && (
                <p
                  id="confirm-password-error"
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {confirmPasswordError.message}
                </p>
              )}
            </div>
          )}

          {!isSignUp && (
            <Link
              href="/forgot-password"
              className="justify-self-end text-sm text-muted-foreground hover:text-primary hover:underline"
            >
              Esqueci minha senha
            </Link>
          )}

          <Button type="submit" disabled={isPending} className="w-full">
            {emailPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>{isSignUp ? "Criando conta..." : "Entrando..."}</span>
              </>
            ) : (
              isSignUp ? "Criar conta" : "Entrar com e-mail"
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          {isSignUp ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}
          <button
            type="button"
            className="font-medium text-primary hover:underline"
            onClick={() => {
              setIsSignUp((current) => !current);
              setEmail("");
              setEmailError(undefined);
              setName("");
              reset();
            }}
            disabled={isPending}
          >
            {isSignUp ? "Entrar" : "Criar conta"}
          </button>
        </p>
      </CardContent>
    </Card>
  );
}