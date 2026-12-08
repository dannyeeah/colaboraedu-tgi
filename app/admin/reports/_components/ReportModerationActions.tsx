
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  Search,
  Save,
  CheckCircle2,
  XCircle,
  Loader2,
  ShieldCheck,
  Lock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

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

import { updateReportStatus } from "@/app/data/report/update-report-status";
import type { ReportType } from "@/app/data/report/get-reports";

interface ReportModerationActionsProps {
  report: ReportType;
}

type ActionStatus =
  | "UnderReview"
  | "Resolved"
  | "Rejected";

export function ReportModerationActions({
  report,
}: ReportModerationActionsProps) {
  const router = useRouter();

  const [notes, setNotes] = useState(
    report.adminNotes ?? ""
  );

  const [confirmation, setConfirmation] =
    useState<"Resolved" | "Rejected" | null>(null);

  const [isPending, startTransition] = useTransition();

  const isFinalized =
    report.status === "Resolved" ||
    report.status === "Rejected";

  const canFinalize = notes.trim().length >= 10;

  function handleUpdate(status: ActionStatus) {
    if (isPending) return;

    if (
      (status === "Resolved" || status === "Rejected") &&
      !canFinalize
    ) {
      toast.error(
        "Informe uma justificativa com pelo menos 10 caracteres."
      );
      return;
    }

    startTransition(async () => {
      try {
        const result = await updateReportStatus({
          reportId: report.id,
          status,
          adminNotes: notes.trim(),
        });

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        toast.success(result.message);
        setConfirmation(null);

        router.refresh();
      } catch (error) {
        console.error(
          "Erro ao atualizar denúncia:",
          error
        );

        toast.error(
          "Não foi possível atualizar a denúncia."
        );
      }
    });
  }

  if (isFinalized) {
    return (
      <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-4">
        <Lock className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

        <div className="space-y-1">
          <p className="text-sm font-semibold">
            Denúncia finalizada
          </p>

          <p className="text-xs text-muted-foreground">
            Esta denúncia já foi concluída e não pode
            ter seu status alterado.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <div className="flex items-center gap-2">
        <ShieldCheck className="size-5 text-primary" />

        <h3 className="font-semibold">
          Ações de moderação
        </h3>
      </div>

      {report.status === "Pending" ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Inicie a análise para registrar observações
            e decidir sobre esta denúncia.
          </p>

          <Button
            className="w-full"
            disabled={isPending}
            onClick={() => handleUpdate("UnderReview")}
          >
            {isPending ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Search className="mr-2 size-4" />
            )}

            {isPending
              ? "Iniciando análise..."
              : "Iniciar análise"}
          </Button>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <Label htmlFor={`admin-notes-${report.id}`}>
              Observações administrativas
            </Label>

            <Textarea
              id={`admin-notes-${report.id}`}
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              placeholder="Registre as conclusões da análise e justifique a decisão tomada..."
              maxLength={2000}
              disabled={isPending}
              className="min-h-32 resize-y"
            />

            <div className="flex justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Mínimo de 10 caracteres para finalizar.
              </span>

              <span>{notes.length}/2000</span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full"
            disabled={isPending}
            onClick={() => handleUpdate("UnderReview")}
          >
            {isPending ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Save className="mr-2 size-4" />
            )}

            Salvar observações
          </Button>

          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              className="bg-green-600 text-white hover:bg-green-700"
              disabled={isPending || !canFinalize}
              onClick={() => setConfirmation("Resolved")}
            >
              <CheckCircle2 className="mr-2 size-4" />
              Resolver denúncia
            </Button>

            <Button
              variant="destructive"
              disabled={isPending || !canFinalize}
              onClick={() => setConfirmation("Rejected")}
            >
              <XCircle className="mr-2 size-4" />
              Rejeitar denúncia
            </Button>
          </div>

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
                  {confirmation === "Resolved"
                    ? "Resolver denúncia?"
                    : "Rejeitar denúncia?"}
                </AlertDialogTitle>

                <AlertDialogDescription>
                  Esta ação finalizará a denúncia e
                  registrará sua justificativa. O status
                  não poderá ser alterado posteriormente.
                  Nenhuma conta será suspensa ou excluída
                  automaticamente.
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

                    if (confirmation) {
                      handleUpdate(confirmation);
                    }
                  }}
                  className={
                    confirmation === "Rejected"
                      ? "bg-destructive text-white hover:bg-destructive/90"
                      : "bg-green-600 text-white hover:bg-green-700"
                  }
                >
                  {isPending && (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  )}

                  {isPending
                    ? "Processando..."
                    : "Confirmar decisão"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </section>
  );
}
