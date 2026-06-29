import { getSupabaseServerClient } from "@/lib/supabase";
import { isUuid } from "@/lib/db/ids";
import type { AIJob, AIJobInsert, AIJobUpdate, DesignMdJobInput } from "@/types/ai-job";
import type { Tool } from "@/types/tool";

function getClient() {
  return getSupabaseServerClient();
}

function isMissingTableError(error: { code?: string } | null): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

function buildDesignMdInput(tool: Tool): DesignMdJobInput {
  return {
    tool: {
      id: tool.id,
      url: tool.url,
      canonical_url: tool.canonical_url ?? tool.url,
      title: tool.title,
      description: tool.description,
      image_url: tool.image_url,
      favicon_url: tool.favicon_url,
      category: tool.category,
      tags: tool.tags,
      notes: tool.notes,
    },
    task: {
      type: "generate_design_md",
      goal: "Generate a reusable DESIGN.md based on this website as a design reference.",
      language: "pt-BR",
      style: "technical, clear, practical, reusable",
    },
  };
}

export async function createDesignMdJob(toolId: string): Promise<AIJob> {
  if (!isUuid(toolId)) {
    throw new Error("Invalid tool id.");
  }

  const { data: tool, error: toolError } = await getClient()
    .from("tools")
    .select("*")
    .eq("id", toolId)
    .single();

  if (toolError || !tool) {
    throw toolError ?? new Error("Tool not found.");
  }

  return createAIJob({
    tool_id: tool.id,
    type: "generate_design_md",
    status: "pending",
    input_json: buildDesignMdInput(tool as Tool),
    user_id: (tool as Tool).user_id ?? null,
  });
}

export async function createAIJob(input: AIJobInsert) {
  const { data, error } = await getClient().from("ai_jobs").insert(input).select("*").single();

  if (error) {
    throw error;
  }

  return data as AIJob;
}

export async function updateAIJob(id: string, input: AIJobUpdate) {
  if (!isUuid(id)) {
    throw new Error("Invalid job id.");
  }

  const { data, error } = await getClient()
    .from("ai_jobs")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data as AIJob;
}

export async function getJobsByTool(toolId: string): Promise<AIJob[]> {
  if (!isUuid(toolId)) {
    return [];
  }

  const { data, error } = await getClient()
    .from("ai_jobs")
    .select("*")
    .eq("tool_id", toolId)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) {
      return [];
    }

    throw error;
  }

  return (data ?? []) as AIJob[];
}

export async function getLatestDesignMdJob(toolId: string): Promise<AIJob | null> {
  if (!isUuid(toolId)) {
    return null;
  }

  const { data, error } = await getClient()
    .from("ai_jobs")
    .select("*")
    .eq("tool_id", toolId)
    .eq("type", "generate_design_md")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) {
      return null;
    }

    throw error;
  }

  return data as AIJob | null;
}

export async function getJobById(id: string): Promise<AIJob | null> {
  if (!isUuid(id)) {
    return null;
  }

  const { data, error } = await getClient()
    .from("ai_jobs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) {
      return null;
    }

    throw error;
  }

  return data as AIJob | null;
}

export async function retryJob(id: string): Promise<AIJob> {
  const job = await getJobById(id);
  if (!job) {
    throw new Error("Job not found.");
  }

  return updateAIJob(id, {
    status: "pending",
    error_message: null,
    started_at: null,
    completed_at: null,
  });
}
