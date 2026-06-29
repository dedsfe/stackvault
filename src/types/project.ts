export type ProjectType =
  | "app"
  | "site"
  | "tool"
  | "game"
  | "landing_page"
  | "experiment"
  | "channel"
  | "other";

export type ProjectStatus =
  | "idea"
  | "building"
  | "published"
  | "paused"
  | "archived";

export type Project = {
  id: string;
  user_id?: string | null;
  name: string;
  slug?: string | null;
  description?: string | null;
  cover_image_url?: string | null;
  logo_url?: string | null;
  type: ProjectType;
  status: ProjectStatus;
  stack?: string[] | null;
  github_url?: string | null;
  live_url?: string | null;
  figma_url?: string | null;
  content_md?: string | null;
  content_json?: any;
  created_at?: string;
  updated_at?: string;
};

export type ProjectInsert = {
  user_id?: string | null;
  name: string;
  slug?: string | null;
  description?: string | null;
  cover_image_url?: string | null;
  logo_url?: string | null;
  type?: ProjectType;
  status?: ProjectStatus;
  stack?: string[] | null;
  github_url?: string | null;
  live_url?: string | null;
  app_store_url?: string | null;
  figma_url?: string | null;
  content_md?: string | null;
  content_json?: any;
};

export type ProjectUpdate = Partial<ProjectInsert>;

export const PROJECT_TYPES: ProjectType[] = [
  "app",
  "site",
  "tool",
  "game",
  "landing_page",
  "experiment",
  "channel",
  "other",
];

export const PROJECT_STATUSES: ProjectStatus[] = [
  "idea",
  "building",
  "published",
  "paused",
  "archived",
];

const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  app: "App",
  site: "Site",
  tool: "Tool",
  game: "Game",
  landing_page: "Landing page",
  experiment: "Experiment",
  channel: "Channel",
  other: "Other",
};

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  idea: "Idea",
  building: "Building",
  published: "Published",
  paused: "Paused",
  archived: "Archived",
};

export function projectTypeLabel(type: ProjectType | null | undefined): string {
  if (!type) {
    return PROJECT_TYPE_LABELS.other;
  }
  return PROJECT_TYPE_LABELS[type] ?? type;
}

export function projectStatusLabel(
  status: ProjectStatus | null | undefined,
): string {
  if (!status) {
    return PROJECT_STATUS_LABELS.idea;
  }
  return PROJECT_STATUS_LABELS[status] ?? status;
}

export function projectSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
