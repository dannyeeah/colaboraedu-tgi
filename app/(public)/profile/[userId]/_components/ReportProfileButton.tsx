
"use client";

import { useState, useTransition } from "react";
import { Flag, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { createReport } from "@/app/data/report/create-report";

const reportReasons = [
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
] as const;

interface ReportProfileButtonProps {
  reportedUserId: string;
  reportedUserName: string;
  courses: {
    id: string;
    title: string;
  }[];
}

export function ReportProfileButton({
  reportedUserId,
  reportedUserName,
  courses,
}: ReportProfileButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [courseId, setCourseId] = useState("none");
  const [description, setDescription] = useState("");

  const [isPending, startTransition] = useTransition();

  const isValid =
    reason !== "" &&
    description.trim().length >= 10 &&
    description.trim().length <= 1000;

  function resetForm() {
    setReason("");
    setCourseId("none");
    setDescription("");
  }

  function handleOpenChange(value: boolean) {
    if (isPending) return;

    setOpen(value);

    if (!value) {
      resetForm();
    }
  }

  function handleSubmit() {
    if (!isValid || isPending) return;

    startTransition(async () => {
      try {
        const result = await createReport({
          reportedUserId,
          courseId:
            courseId === "none" ? undefined : courseId,
          reason,
          description: description.trim(),
        });

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        toast.success(result.message);

        resetForm();
        setOpen(false);
      } catch (error) {
  console.error("Erro no envio da denúncia:", error);

  toast.error(
    "Não foi possível enviar a denúncia. Tente novamente."
  );
}
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Flag className="mr-2 size-4" />
          Denunciar perfil
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="size-5 text-destructive" />
            Denunciar perfil
          </DialogTitle>

          <DialogDescription>
            Informe o motivo da denúncia contra{" "}
            <span className="font-semibold text-foreground">
              {reportedUserName}
            </span>
            . Nossa equipe administrativa analisará o caso.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          {/* Motivo da denúncia */}
          <div className="space-y-2">
            <Label htmlFor="report-reason">
              Motivo da denúncia *
            </Label>

            <Select
              value={reason}
              onValueChange={setReason}
              disabled={isPending}
            >
              <SelectTrigger
                id="report-reason"
                className="w-full"
              >
                <SelectValue placeholder="Selecione um motivo" />
              </SelectTrigger>

              <SelectContent>
                {reportReasons.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Curso relacionado */}
          {courses.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="report-course">
                Curso relacionado (opcional)
              </Label>

              <Select
                value={courseId}
                onValueChange={setCourseId}
                disabled={isPending}
              >
                <SelectTrigger
                  id="report-course"
                  className="w-full"
                >
                  <SelectValue placeholder="Selecione um curso" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="none">
                    Denunciar o perfil em geral
                  </SelectItem>

                  {courses.map((course) => (
                    <SelectItem
                      key={course.id}
                      value={course.id}
                    >
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <p className="text-xs text-muted-foreground">
                Se a denúncia estiver relacionada a um curso
                específico, selecione-o acima.
              </p>
            </div>
          )}

          {/* Descrição */}
          <div className="space-y-2">
            <Label htmlFor="report-description">
              Descrição da denúncia *
            </Label>

            <Textarea
              id="report-description"
              placeholder="Descreva o ocorrido e explique por que considera esse conteúdo ou comportamento inadequado..."
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              maxLength={1000}
              disabled={isPending}
              required
              className="min-h-32 resize-y"
            />

            <div className="flex justify-between gap-2 text-xs text-muted-foreground">
              <span>Mínimo de 10 caracteres.</span>

              <span>
                {description.length}/1000
              </span>
            </div>
          </div>

          {/* Aviso de privacidade */}
          <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />

            <p className="text-xs leading-relaxed text-muted-foreground">
              Sua denúncia será encaminhada à equipe de
              moderação. Não inclua informações pessoais
              desnecessárias na descrição.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              variant="destructive"
              disabled={!isValid || isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Flag className="mr-2 size-4" />
                  Enviar denúncia
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
