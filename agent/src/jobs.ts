import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, AIJob, Tool } from "./types.js";

export function createJobRepository(client: SupabaseClient<Database>) {
  return {
    async listPendingDesignJobs(): Promise<AIJob[]> {
      const { data, error } = await client
        .from("ai_jobs")
        .select("*")
        .eq("status", "pending")
        .eq("type", "generate_design_md")
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }

      return (data ?? []) as AIJob[];
    },

    async markProcessing(jobId: string, jobDir: string): Promise<AIJob> {
      const { data, error } = await client
        .from("ai_jobs")
        .update({
          status: "processing",
          started_at: new Date().toISOString(),
          local_job_path: jobDir,
        })
        .eq("id", jobId)
        .select("*")
        .single();

      if (error) {
        throw error;
      }

      return data as AIJob;
    },

    async markCompleted(jobId: string, outputMarkdown: string): Promise<AIJob> {
      const { data, error } = await client
        .from("ai_jobs")
        .update({
          status: "completed",
          output_markdown: outputMarkdown,
          completed_at: new Date().toISOString(),
          error_message: null,
        })
        .eq("id", jobId)
        .select("*")
        .single();

      if (error) {
        throw error;
      }

      return data as AIJob;
    },

    async markFailed(jobId: string, errorMessage: string): Promise<AIJob> {
      const { data, error } = await client
        .from("ai_jobs")
        .update({
          status: "failed",
          error_message: errorMessage,
        })
        .eq("id", jobId)
        .select("*")
        .single();

      if (error) {
        throw error;
      }

      return data as AIJob;
    },

    async storeDesignDocument(job: AIJob, outputMarkdown: string) {
      if (!job.tool_id) {
        throw new Error("Job is not linked to a tool.");
      }

      const tool = await client.from("tools").select("*").eq("id", job.tool_id).single();

      if (tool.error || !tool.data) {
        throw tool.error ?? new Error("Tool not found.");
      }

      const { error } = await client.from("design_documents").insert({
        user_id: job.user_id,
        tool_id: job.tool_id,
        ai_job_id: job.id,
        title: `${(tool.data as Tool).title ?? "Design"} DESIGN.md`,
        content_md: outputMarkdown,
        source_url: (tool.data as Tool).canonical_url ?? (tool.data as Tool).url,
      });

      if (error) {
        throw error;
      }
    },
  };
}
