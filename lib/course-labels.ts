export const courseCategoryLabels: Record<string, string> = {
  "Health & Fitness": "Saúde e Bem-estar",
  Development: "Desenvolvimento",
  Design: "Design",
  Marketing: "Marketing",
  Business: "Negócios",
  Productivity: "Produtividade",
};

export const courseLevelLabels: Record<string, string> = {
  Beginner: "Iniciante",
  Intermediate: "Intermediário",
  Advanced: "Avançado",
};

export const courseStatusLabels: Record<string, string> = {
  Draft: "Rascunho",
  Daft: "Rascunho",
  Published: "Publicado",
  Archived: "Arquivado",
};

export function getCourseCategoryLabel(category: string): string {
  return courseCategoryLabels[category] ?? category;
}

export function getCourseLevelLabel(level: string): string {
  return courseLevelLabels[level] ?? level;
}

export function getCourseStatusLabel(status: string): string {
  return courseStatusLabels[status] ?? status;
}