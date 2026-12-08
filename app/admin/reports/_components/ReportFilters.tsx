
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, FilterX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReportFiltersProps {
  initialSearch: string;
  initialStatus: string;
  initialReason: string;
}

const statusOptions = [
  { value: "all", label: "Todos os status" },
  { value: "Pending", label: "Pendentes" },
  { value: "UnderReview", label: "Em análise" },
  { value: "Resolved", label: "Resolvidas" },
  { value: "Rejected", label: "Rejeitadas" },
];

const reasonOptions = [
  { value: "all", label: "Todos os motivos" },
  {
    value: "InappropriateContent",
    label: "Conteúdo impróprio",
  },
  {
    value: "Harassment",
    label: "Assédio ou comportamento ofensivo",
  },
  {
    value: "Discrimination",
    label: "Discriminação ou discurso de ódio",
  },
  {
    value: "Spam",
    label: "Spam ou publicidade indevida",
  },
  {
    value: "CopyrightViolation",
    label: "Violação de direitos autorais",
  },
  {
    value: "Fraud",
    label: "Fraude ou informações enganosas",
  },
  {
    value: "Other",
    label: "Outro motivo",
  },
];

export function ReportFilters({
  initialSearch,
  initialStatus,
  initialReason,
}: ReportFiltersProps) {
  const router = useRouter();

  const [search, setSearch] = useState(initialSearch);
  const [status, setStatus] = useState(initialStatus);
  const [reason, setReason] = useState(initialReason);

  function applyFilters(
    nextSearch: string,
    nextStatus: string,
    nextReason: string
  ) {
    const params = new URLSearchParams();

    if (nextSearch.trim()) {
      params.set("q", nextSearch.trim());
    }

    if (nextStatus !== "all") {
      params.set("status", nextStatus);
    }

    if (nextReason !== "all") {
      params.set("reason", nextReason);
    }

    const query = params.toString();

    router.replace(
      query
        ? `/admin/reports?${query}`
        : "/admin/reports",
      { scroll: false }
    );
  }

  function clearFilters() {
    setSearch("");
    setStatus("all");
    setReason("all");

    router.replace("/admin/reports", {
      scroll: false,
    });
  }

  return (
    <form
      className="space-y-4 rounded-lg border bg-muted/20 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        applyFilters(search, status, reason);
      }}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Pesquisa */}
        <div className="space-y-2">
          <Label htmlFor="report-search">
            Pesquisar
          </Label>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              id="report-search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Nome, e-mail ou curso..."
              maxLength={200}
              className="pl-9"
            />
          </div>
        </div>

        {/* Status */}
        <div className="space-y-2">
          <Label htmlFor="report-status">
            Status
          </Label>

          <Select
            value={status}
            onValueChange={setStatus}
          >
            <SelectTrigger
              id="report-status"
              className="w-full"
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Motivo */}
        <div className="space-y-2">
          <Label htmlFor="report-reason">
            Motivo
          </Label>

          <Select
            value={reason}
            onValueChange={setReason}
          >
            <SelectTrigger
              id="report-reason"
              className="w-full"
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {reasonOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={clearFilters}
        >
          <FilterX className="mr-2 size-4" />
          Limpar filtros
        </Button>

        <Button type="submit">
          <Search className="mr-2 size-4" />
          Aplicar filtros
        </Button>
      </div>
    </form>
  );
}
