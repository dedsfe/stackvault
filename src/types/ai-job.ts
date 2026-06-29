import type { Tool } from "@/types/tool";

export type AIJobType =
  | "generate_design_md"
  | "generate_codex_prompt"
  | "generate_project_summary"
  | "generate_onboarding_doc"
  | "generate_dos_donts";

export type AIJobStatus = "pending" | "processing" | "completed" | "failed";

export type DesignMdJobInput = {
  tool: Pick<
    Tool,
    | "id"
    | "url"
    | "canonical_url"
    | "title"
    | "description"
    | "image_url"
    | "favicon_url"
    | "category"
    | "tags"
    | "notes"
  >;
  task: {
    type: "generate_design_md";
    goal: string;
    language: "pt-BR";
    style: string;
  };
};

export type AIJob = {
  id: string;
  user_id: string | null;
  tool_id: string | null;
  project_id: string | null;
  type: AIJobType;
  status: AIJobStatus;
  input_json: DesignMdJobInput | Record<string, unknown>;
  output_markdown: string | null;
  error_message: string | null;
  local_job_path: string | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
};

export type AIJobInsert = {
  user_id?: string | null;
  tool_id?: string | null;
  project_id?: string | null;
  type: AIJobType;
  status?: AIJobStatus;
  input_json: DesignMdJobInput | Record<string, unknown>;
  output_markdown?: string | null;
  error_message?: string | null;
  local_job_path?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
};

export type AIJobUpdate = Partial<AIJobInsert>;
