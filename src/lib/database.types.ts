import type { AIJob, AIJobInsert, AIJobUpdate } from "@/types/ai-job";
import type {
  DesignDocument,
  DesignDocumentInsert,
} from "@/types/design-document";
import type { Project, ProjectInsert, ProjectUpdate } from "@/types/project";
import type { Tool, ToolInsert, ToolUpdate } from "@/types/tool";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      tools: {
        Row: Tool;
        Insert: ToolInsert;
        Update: ToolUpdate;
        Relationships: [];
      };
      projects: {
        Row: Project;
        Insert: ProjectInsert;
        Update: ProjectUpdate;
        Relationships: [];
      };
      ai_jobs: {
        Row: AIJob;
        Insert: AIJobInsert;
        Update: AIJobUpdate;
        Relationships: [];
      };
      design_documents: {
        Row: DesignDocument;
        Insert: DesignDocumentInsert;
        Update: Partial<DesignDocumentInsert>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
