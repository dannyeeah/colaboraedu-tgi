import { adminGetCourses } from "@/app/data/admin/admin-get-courses";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import {
  AdminCourseCardSkeleton,
  AdmincourseCard,
} from "./_components/AdminCourseCard";
import { EmptyState } from "@/components/general/EmptyStae";
import { Suspense } from "react";
import { PlusIcon } from "lucide-react";

export default function CoursesPages() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Gerenciar Cursos
          </h1>

          <p className="text-sm text-muted-foreground">
            Crie cursos, organize as aulas e adicione vídeos para compartilhar
            seus conhecimentos.
          </p>
        </div>

        <Link
          className={buttonVariants({
            className: "w-full sm:w-auto",
          })}
          href="/admin/courses/create"
        >
          <PlusIcon className="size-4" />
          Criar novo curso
        </Link>
      </div>

      <Suspense fallback={<AdminCourseCardSkeletonLayout />}>
        <RenderCourses />
      </Suspense>
    </div>
  );
}

async function RenderCourses() {
  const data = await adminGetCourses();

  if (data.length === 0) {
    return (
      <EmptyState
        title="Nenhum curso encontrado"
        description="Comece a ensinar: crie seu curso, organize as aulas e adicione vídeos."
        buttonText="Criar meu primeiro curso"
        href="/admin/courses/create"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data.length}{" "}
          {data.length === 1
            ? "curso encontrado"
            : "cursos encontrados"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3">
        {data.map((course) => (
          <AdmincourseCard key={course.id} data={course} />
        ))}
      </div>
    </div>
  );
}

function AdminCourseCardSkeletonLayout() {
  return (
    <div className="space-y-4">
      <div className="h-5 w-36 animate-pulse rounded bg-muted" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <AdminCourseCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}