
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  UserX,
  UserCheck,
  ShieldAlert,
  Loader2,
  Lock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { updateUserSuspension } from "@/app/data/admin/update-user-suspension";
import { isUserSuspended } from "@/lib/user-suspension";
import type { ReportType } from "@/app/data/report/get-reports";

type Duration = "1" | "7" | "15" | "30" | "indefinite";

interface ReportUserActionsProps {
  report: ReportType;
}

export function ReportUserActions({
  report,
}: ReportUserActionsProps) {
  const router = useRouter();

  const [reason, setReason] = useState("");
  const [duration, setDuration] = useState<Duration>("7");

  const [confirmation, setConfirmation] =
    useState<"suspend" | "reactivate" | null>(null);

  const [isPending, startTransition] = useTransition();

  const user = report.reportedUser;

  if (!user) {
    return null;
  }

  const suspended = isUserSuspended(user);

  const expired =
    user.banned === true && !suspended;

  const canSuspend =
    report.status === "UnderReview" ||
    report.status === "Resolved";

  function handleAction() {
    if (!confirmation || isPending) return;

    startTransition(async () => {
      try {
        const result = await updateUserSuspension(
          confirmation === "suspend"
            ? {
                reportId: report.id,
                action: "suspend",
                reason: reason.trim(),
                duration,
              }
            : {
                reportId: report.id,
                action: "reactivate",
              }
        );

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        toast.success(result.message);

        setConfirmation(null);
        setReason("");
        setDuration("7");

        router.refresh();
      } catch {
        toast.error("Não foi possível atualizar o perfil.");
      }
    });
  }

  if (user.role === "superadmin") {
    return (
      <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-4">
        <Lock className="size-5 shrink-0" />

        <p className="text-sm text-muted-foreground">
          O perfil de um superadministrador é protegido.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <div className="flex items-center gap-2">
        <ShieldAlert className="size-5 text-primary" />

        <h3 className="font-semibold">
          Gerenciamento do perfil
        </h3>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm">Status da conta</span>

        {suspended ? (
          <Badge variant="destructive">Suspenso</Badge>
        ) : (
          <Badge className="bg-green-600 text-white">
            Ativo
          </Badge>
        )}
      </div>

      {suspended ? (
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">
              Motivo da suspensão
            </p>

            <p className="whitespace-pre-wrap break-words rounded-lg border bg-muted/30 p-3 text-sm">
              {user.banReason ?? "Não informado"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium">
              Término da suspensão
            </p>

            <p className="text-sm text-muted-foreground">
              {user.banExpires
                ? new Intl.DateTimeFormat("pt-BR", {
                    dateStyle: "short",
                    timeStyle: "short",
                    timeZone: "America/Sao_Paulo",
                  }).format(new Date(user.banExpires))
                : "Por tempo indeterminado"}
            </p>
          </div>

          <Button
            className="w-full bg-green-600 text-white hover:bg-green-700"
            disabled={isPending}
            onClick={() => setConfirmation("reactivate")}
          >
            <UserCheck className="mr-2 size-4" />
            Reativar perfil
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {expired && (
            <p className="rounded-lg border bg-muted/40 p-3 text-sm">
              A suspensão anterior expirou. O acesso
              à plataforma está liberado.
            </p>
          )}

          {canSuspend ? (
            <>
              <div className="space-y-2">
                <Label htmlFor={`ban-reason-${report.id}`}>
                  Motivo da suspensão
                </Label>

                <Textarea
                  id={`ban-reason-${report.id}`}
                  value={reason}
                  onChange={(event) =>
                    setReason(event.target.value)
                  }
                  placeholder="Informe a justificativa da suspensão..."
                  maxLength={1000}
                  disabled={isPending}
                  className="min-h-24 resize-y"
                />

                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Mínimo de 10 caracteres.</span>
                  <span>{reason.length}/1000</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Duração da suspensão</Label>

                <Select
                  value={duration}
                  onValueChange={(value) =>
                    setDuration(value as Duration)
                  }
                  disabled={isPending}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="1">1 dia</SelectItem>
                    <SelectItem value="7">7 dias</SelectItem>
                    <SelectItem value="15">15 dias</SelectItem>
                    <SelectItem value="30">30 dias</SelectItem>
                    <SelectItem value="indefinite">
                      Por tempo indeterminado
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <p className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
                A suspensão encerrará as sessões do usuário
                e bloqueará seu acesso à plataforma.
                Seus cursos ficarão indisponíveis nas
                áreas de aprendizagem, sem excluir os
                registros acadêmicos.
              </p>

              <Button
                variant="destructive"
                className="w-full"
                disabled={
                  isPending || reason.trim().length < 10
                }
                onClick={() => setConfirmation("suspend")}
              >
                <UserX className="mr-2 size-4" />
                Suspender perfil
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              A denúncia precisa estar em análise ou
              resolvida para permitir a suspensão.
            </p>
          )}
        </div>
      )}

      <AlertDialog
        open={confirmation !== null}
        onOpenChange={(open) => {
          if (!open && !isPending) {
            setConfirmation(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmation === "suspend"
                ? "Suspender este perfil?"
                : "Reativar este perfil?"}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {confirmation === "suspend"
                ? `A conta de ${user.name} será suspensa e suas sessões serão encerradas. Nenhum registro acadêmico será excluído.`
                : `A conta de ${user.name} voltará a ter acesso à plataforma. Seus cursos publicados ficarão disponíveis novamente.`}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              Cancelar
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={isPending}
              onClick={(event) => {
                event.preventDefault();
                handleAction();
              }}
              className={
                confirmation === "suspend"
                  ? "bg-destructive text-white hover:bg-destructive/90"
                  : "bg-green-600 text-white hover:bg-green-700"
              }
            >
              {isPending && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}

              {isPending
                ? "Processando..."
                : "Confirmar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
