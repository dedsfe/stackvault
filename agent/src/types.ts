export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ToolStatus =
  | "saved"
  | "testing"
  | "favorite"
  | "using"
  | "rejected";

export type ToolPricing = "free" | "freemium" | "paid" | "unknown";
export type ToolContentType =
  | "tool"
  | "site"
  | "article"
  | "video"
  | "youtube_video"
  | "other";

export type Tool = {
  id: string;
  user_id: string | null;
  url: string;
  canonical_url: string | null;
  title: string | null;
  description: string | null;
  image_url: string | null;
  favicon_url: string | null;
  category: string | null;
  tags: string[] | null;
  notes: string | null;
  pricing: ToolPricing | null;
  status: ToolStatus | null;
  rating: number | null;
  content_type: ToolContentType | null;
  created_at: string;
  updated_at: string;
};

export type AIJobType =
  | "generate_design_md"
  | "generate_codex_prompt"
  | "generate_project_summary"
  | "generate_onboarding_doc"
  | "generate_dos_donts";

export type AIJobStatus = "pending" | "processing" | "completed" | "failed";

export type AIJob = {
  id: string;
  user_id: string | null;
  tool_id: string | null;
  project_id: string | null;
  type: AIJobType;
  status: AIJobStatus;
  input_json: Json;
  output_markdown: string | null;
  error_message: string | null;
  local_job_path: string | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
};

export type DesignDocument = {
  id: string;
  user_id: string | null;
  tool_id: string | null;
  ai_job_id: string | null;
  title: string;
  content_md: string;
  source_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      tools: {
        Row: Tool;
        Insert: Partial<Tool> & Pick<Tool, "url">;
        Update: Partial<Tool>;
        Relationships: [];
      };
      ai_jobs: {
        Row: AIJob;
        Insert: Partial<AIJob> & Pick<AIJob, "type" | "input_json">;
        Update: Partial<AIJob>;
        Relationships: [];
      };
      design_documents: {
        Row: DesignDocument;
        Insert: Partial<DesignDocument> & Pick<DesignDocument, "title" | "content_md">;
        Update: Partial<DesignDocument>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
