"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X, BookOpen } from "lucide-react";
import type { PublicCourseType } from "@/app/data/course/get-all-courses";
import { PublicCourseCard } from "./PublicCourseCard";

interface CourseSearchProps {
  courses: PublicCourseType[];
}

function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const categoryLabels: Record<string, string> = {
  "Health & Fitness": "Saúde e Bem-estar",
  Development: "Desenvolvimento",
  Design: "Design",
  Marketing: "Marketing",
  Business: "Negócios",
  Productivity: "Produtividade",
};

export function CourseSearch({ courses }: CourseSearchProps) {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";

  const [search, setSearch] = useState(query);

  useEffect(() => {
    setSearch(query);
  }, [query]);

  const normalizedSearch = normalizeText(search);

  const filteredCourses = courses.filter((course) => {
    const searchableText = normalizeText(
      [
        course.title,
        course.smallDescription,
        course.category,
        categoryLabels[course.category] ?? course.category,
        course.user?.name ?? "",
      ].join(" ")
    );

    return searchableText.includes(normalizedSearch);
  });

  function clearSearch() {
    setSearch("");

    const url = new URL(window.location.href);
    url.searchParams.delete("q");

    window.history.replaceState(null, "", url.toString());
  }

  return (
    <div className="space-y-6">
      {/* Barra de pesquisa */}
      <div className="relative w-full max-w-xl">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />

        <input
          type="search"
          aria-label="Pesquisar por curso, categoria ou autor"
          placeholder="Pesquisar por curso, categoria ou autor..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-12 w-full rounded-xl border bg-background pl-12 pr-12 text-sm text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
        />

        {search && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Limpar pesquisa"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      {/* Quantidade de resultados */}
      <p className="text-sm text-muted-foreground">
        {filteredCourses.length}{" "}
        {normalizedSearch
          ? filteredCourses.length === 1
            ? "curso encontrado"
            : "cursos encontrados"
          : filteredCourses.length === 1
            ? "curso disponível"
            : "cursos disponíveis"}
      </p>

      {/* Resultados da pesquisa */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <PublicCourseCard key={course.id} data={course} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
          <div className="mb-4 rounded-full bg-primary/10 p-4">
            <BookOpen className="size-8 text-primary" />
          </div>

          <h2 className="text-xl font-semibold">
            Nenhum curso encontrado
          </h2>

          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Não encontramos cursos correspondentes à sua pesquisa.
            Tente utilizar outras palavras.
          </p>

          <button
            type="button"
            onClick={clearSearch}
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Limpar pesquisa
          </button>
        </div>
      )}
    </div>
  );
}