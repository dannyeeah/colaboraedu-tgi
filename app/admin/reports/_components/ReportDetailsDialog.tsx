
"use client";
import { ReportUserActions } from "./ReportUserActions";
import { Eye, Flag, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ReportModerationActions } from "./ReportModerationActions";
import { isUserSuspended } from "@/lib/user-suspension";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

import type { ReportType } from "@/app/data/report/get-reports";

interface ReportDetailsDialogProps {
  report: ReportType;
}

const reasonLabels: Record<string, string> = {
  InappropriateContent: "Conteúdo impróprio",
  Harassment: "Assédio ou comportamento ofensivo",
  Discrimination: "Discriminação ou discurso de ódio",
  Spam: "Spam ou publicidade indevida",
  CopyrightViolation: "Violação de direitos autorais",
  Fraud: "Fraude ou informações enganosas",
  Other: "Outro motivo",
};

const statusLabels: Record<string, string> = {
  Pending: "Pendente",
  UnderReview: "Em análise",
  Resolved: "Resolvida",
  Rejected: "Rejeitada",
};

const roleLabels: Record<string, string> = {
  user: "Estudante",
  admin: "Professor",
  superadmin: "Superadministrador",
};

const statusColors: Record<string, string> = {
  Pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  UnderReview:
    "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Resolved:
    "border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400",
  Rejected:
    "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
};

function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(date));
}

export function ReportDetailsDialog({
  report,
}: ReportDetailsDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Eye className="mr-2 size-4" />
          Ver detalhes
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="size-5 text-primary" />
            Detalhes da denúncia
          </DialogTitle>

          <DialogDescription>
            Consulte as informações da denúncia registrada
            na plataforma.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Status e data */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge
              variant="outline"
              className={statusColors[report.status] ?? ""}
            >
              {statusLabels[report.status] ?? report.status}
            </Badge>

            <span className="text-sm text-muted-foreground">
              {formatDate(report.createdAt)}
            </span>
          </div>

          <Separator />

          {/* Usuários envolvidos */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 space-y-2 rounded-lg border p-4">
              <h3 className="text-sm font-semibold">
                Usuário denunciado
              </h3>

              {report.reportedUser ? (
                <>
                  <p className="break-words font-medium">
                    {report.reportedUser.name}
                  </p>

                  <p className="break-all text-sm text-muted-foreground">
                    {report.reportedUser.email}
                  </p>

                  <Badge variant="secondary">
                    {roleLabels[report.reportedUser.role ?? ""] ??
                      report.reportedUser.role ??
                      "Não informado"}
                  </Badge>

                  {isUserSuspended(report.reportedUser) && (
                    <div>
                      <Badge variant="destructive">
                        Suspenso
                      </Badge>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Usuário excluído
                </p>
              )}
            </div>

            <div className="min-w-0 space-y-2 rounded-lg border p-4">
              <h3 className="text-sm font-semibold">
                Denunciante
              </h3>

              {report.reporter ? (
                <>
                  <p className="break-words font-medium">
                    {report.reporter.name}
                  </p>

                  <p className="break-all text-sm text-muted-foreground">
                    {report.reporter.email}
                  </p>

                  <Badge variant="secondary">
                    {roleLabels[report.reporter.role ?? ""] ??
                      report.reporter.role ??
                      "Não informado"}
                  </Badge>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Usuário excluído
                </p>
              )}
            </div>
          </div>

          {/* Motivo */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">
              Motivo da denúncia
            </h3>

            <p className="rounded-lg border bg-muted/30 p-3 text-sm">
              {reasonLabels[report.reason] ?? report.reason}
            </p>
          </div>

          {/* Curso relacionado */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">
              Curso relacionado
            </h3>

            <p className="text-sm text-muted-foreground">
              {report.course?.title ??
                "Nenhum curso vinculado ou curso indisponível."}
            </p>
          </div>

          {/* Descrição completa */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">
              Descrição da denúncia
            </h3>

            <div className="min-h-24 whitespace-pre-wrap break-words rounded-lg border bg-muted/30 p-4 text-sm">
              {report.description}
            </div>
          </div>

          <Separator />

          {/* Informações administrativas */}
          <div className="space-y-3">
            <h3 className="font-semibold">
              Informações administrativas
            </h3>

            <div className="space-y-1">
              <p className="text-sm font-medium">
                Responsável pela análise
              </p>

              <p className="text-sm text-muted-foreground">
                {report.reviewedBy?.name ??
                  "Ainda não atribuído ou indisponível"}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">
                Data da análise
              </p>

              <p className="text-sm text-muted-foreground">
                {report.reviewedAt
                  ? formatDate(report.reviewedAt)
                  : "Ainda não analisada"}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">
                Observações administrativas
              </p>

              <p className="whitespace-pre-wrap break-words rounded-lg border p-3 text-sm text-muted-foreground">
                {report.adminNotes ??
                  "Nenhuma observação registrada."}
              </p>
            </div>
          </div>
<Separator />

<ReportModerationActions
  key={`${report.id}-${report.updatedAt.toISOString()}`}
  report={report}
/>
<Separator />

<ReportUserActions report={report} />
          {/* Aviso de confidencialidade */}
          <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-3">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-primary" />

            <p className="text-xs leading-relaxed text-muted-foreground">
              Estas informações são confidenciais e destinadas
              exclusivamente à equipe de moderação. A denúncia
              deverá ser analisada antes de qualquer medida
              administrativa.
            </p>
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">
              Fechar
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
