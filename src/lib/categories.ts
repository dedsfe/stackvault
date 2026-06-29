export const categories = [
  { value: "All", label: "Todas" },
  { value: "AI", label: "IA" },
  { value: "Design", label: "Design" },
  { value: "Development", label: "Desenvolvimento" },
  { value: "Marketing", label: "Marketing" },
  { value: "Productivity", label: "Produtividade" },
  { value: "Research", label: "Pesquisa" },
  { value: "Inspiration", label: "Inspiracao" },
] as const;

export type CategoryOption = (typeof categories)[number]["value"];
