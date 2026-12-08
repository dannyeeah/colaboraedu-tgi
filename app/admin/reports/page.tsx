
import { requireSuperAdmin } from "@/app/data/admin/require-superadmin";
import { getReports } from "@/app/data/report/get-reports";
import { getReportStats } from "@/app/data/report/get-report-stats";
import { isUserSuspended } from "@/lib/user-suspension";
import { ReportDetailsDialog } from "./_components/ReportDetailsDialog";
import { ReportFilters } from "./_components/ReportFilters";

import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Flag,
  Clock,
  Search,
  CheckCircle2,
  XCircle,
  ShieldAlert,
} from "lucide-react";

import Link from "next/link";

export const dynamic = "force-dynamic";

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

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(date);
}

type PageProps = {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    reason?: string | string[];
  }>;
};

export default async function AdminReportsPage({
  searchParams,
}: PageProps) {
  await requireSuperAdmin();

  const params = await searchParams;

  const search =
    typeof params.q === "string"
      ? params.q.trim().slice(0, 200)
      : "";

  const status =
    typeof params.status === "string" &&
    Object.hasOwn(statusLabels, params.status)
      ? params.status
      : "all";

  const reason =
    typeof params.reason === "string" &&
    Object.hasOwn(reasonLabels, params.reason)
      ? params.reason
      : "all";

  const hasFilters =
    search !== "" ||
    status !== "all" ||
    reason !== "all";

  const [reports, stats] = await Promise.all([
    getReports({
      search,
      status,
      reason,
    }),
    getReportStats(),
  ]);

  const indicators = [
    {
      title: "Total de denúncias",
      value: stats.total,
      icon: Flag,
      color: "text-muted-foreground",
    },
    {
      title: "Pendentes",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-500",
    },
    {
      title: "Em análise",
      value: stats.underReview,
      icon: Search,
      color: "text-blue-500",
    },
    {
      title: "Resolvidas",
      value: stats.resolved,
      icon: CheckCircle2,
      color: "text-green-500",
    },
    {
      title: "Rejeitadas",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <header>
        <div className="flex items-center gap-3">
          <ShieldAlert className="size-8 text-primary" />

          <h1 className="text-3xl font-bold tracking-tight">
            Gerenciamento de denúncias
          </h1>
        </div>

        <p className="mt-2 text-muted-foreground">
          Acompanhe e gerencie as denúncias realizadas
          pela comunidade ColaboraEdu.
        </p>
      </header>

      {/* Indicadores */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {indicators.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {item.title}
                </CardTitle>

                <Icon className={`size-5 ${item.color}`} />
              </CardHeader>

              <CardContent>
                <div className="text-3xl font-bold">
                  {item.value}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Listagem de denúncias */}
      <Card>
        <CardHeader>
          <CardTitle>Denúncias recebidas</CardTitle>

          <CardDescription>
            Consulte as denúncias registradas na plataforma,
            da mais recente para a mais antiga.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filtros */}
          <ReportFilters
            key={JSON.stringify([search, status, reason])}
            initialSearch={search}
            initialStatus={status}
            initialReason={reason}
          />

          {/* Quantidade de resultados */}
          <p className="text-sm text-muted-foreground">
            Exibindo {reports.length} de {stats.total} denúncias.
          </p>

          {/* Resultados vazios */}
          {reports.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
              <Flag className="size-12 text-muted-foreground" />

              <h3 className="font-semibold">
                {hasFilters
                  ? "Nenhuma denúncia encontrada"
                  : "Nenhuma denúncia registrada"}
              </h3>

              <p className="text-sm text-muted-foreground">
                {hasFilters
                  ? "Tente alterar ou limpar os filtros selecionados."
                  : "As denúncias enviadas pelos usuários aparecerão aqui."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Denunciado</TableHead>
                    <TableHead>Denunciante</TableHead>
                    <TableHead>Motivo</TableHead>
                    <TableHead>Curso relacionado</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">
                      Ações
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      {/* Usuário denunciado */}
                      <TableCell>
                        {report.reportedUser ? (
                          <div className="space-y-1">
                            <Link
                              href={`/profile/${encodeURIComponent(
                                report.reportedUser.id
                              )}`}
                              className="font-medium hover:text-primary hover:underline"
                            >
                              {report.reportedUser.name}
                            </Link>

                            <p className="text-xs text-muted-foreground">
                              {report.reportedUser.email}
                            </p>

                            {isUserSuspended(report.reportedUser) && (
                              <Badge variant="destructive">
                                Suspenso
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">
                            Usuário excluído
                          </span>
                        )}
                      </TableCell>

                      {/* Denunciante */}
                      <TableCell>
                        {report.reporter ? (
                          <div className="space-y-1">
                            <p className="font-medium">
                              {report.reporter.name}
                            </p>

                            <p className="text-xs text-muted-foreground">
                              {report.reporter.email}
                            </p>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">
                            Usuário excluído
                          </span>
                        )}
                      </TableCell>

                      {/* Motivo */}
                      <TableCell className="whitespace-normal">
                        {reasonLabels[report.reason] ??
                          report.reason}
                      </TableCell>

                      {/* Curso relacionado */}
                      <TableCell>
                        {report.course ? (
                          report.course.status === "Published" ? (
                            <Link
                              href={`/courses/${report.course.slug}`}
                              className="font-medium hover:text-primary hover:underline"
                            >
                              {report.course.title}
                            </Link>
                          ) : (
                            <span>
                              {report.course.title}
                            </span>
                          )
                        ) : (
                          <span className="text-muted-foreground">
                            Não disponível
                          </span>
                        )}
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            statusColors[report.status] ?? ""
                          }
                        >
                          {statusLabels[report.status] ??
                            report.status}
                        </Badge>
                      </TableCell>

                      {/* Data */}
                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDate(report.createdAt)}
                      </TableCell>

                      {/* Ações */}
                      <TableCell className="text-right">
                        <ReportDetailsDialog report={report} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
