import { getAllCourses } from "@/app/data/course/get-all-courses";
import {
  PublicCourseCard,
  PublicCourseCardSkeleton,
} from "../_components/PublicCourseCard";
import { Suspense } from "react";
import { BookOpen } from "lucide-react";

export default function PublicCoursesRoute() {
  return (
    <div className="mt-5 space-y-8 pb-10">
      <div className="flex flex-col space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Explore os cursos
        </h1>

        <p className="text-muted-foreground max-w-2xl">
          Descubra novas oportunidades de aprendizado, desenvolva suas
          habilidades e amplie seus conhecimentos com os cursos do
          ColaboraEdu.
        </p>
      </div>

      <Suspense fallback={<LoadingSkeletonLayout />}>
        <RenderCourses />
      </Suspense>
    </div>
  );
}

async function RenderCourses() {
  const courses = await getAllCourses();

  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
        <div className="mb-4 rounded-full bg-primary/10 p-4">
          <BookOpen className="size-8 text-primary" />
        </div>

        <h2 className="text-xl font-semibold">
          Nenhum curso disponível
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Ainda não há cursos disponíveis no catálogo.
          Volte em breve para conferir as novidades.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {courses.length}{" "}
        {courses.length === 1
          ? "curso disponível"
          : "cursos disponíveis"}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <PublicCourseCard key={course.id} data={course} />
        ))}
      </div>
    </div>
  );
}

function LoadingSkeletonLayout() {
  return (
    <div className="space-y-4">
      <div className="h-5 w-36 animate-pulse rounded bg-muted" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <PublicCourseCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}