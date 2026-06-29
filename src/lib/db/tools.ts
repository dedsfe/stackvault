import { supabase } from "@/lib/supabase";
import { isUuid } from "@/lib/db/ids";
import type { Tool, ToolInsert, ToolUpdate } from "@/types/tool";

function getClient() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return supabase;
}

export async function getTools(): Promise<Tool[]> {
  const { data, error } = await getClient()
    .from("tools")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function getToolById(id: string): Promise<Tool | null> {
  if (!isUuid(id)) {
    return null;
  }

  const { data, error } = await getClient()
    .from("tools")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function createTool(input: ToolInsert): Promise<Tool> {
  const { data, error } = await getClient()
    .from("tools")
    .insert({
      pricing: "unknown",
      status: "saved",
      content_type: "tool",
      tags: [],
      canonical_url: input.canonical_url ?? input.url,
      ...input,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateTool(id: string, input: ToolUpdate): Promise<Tool> {
  if (!isUuid(id)) {
    throw new Error("Invalid tool id.");
  }

  const { data, error } = await getClient()
    .from("tools")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteTool(id: string): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Invalid tool id.");
  }

  const { error } = await getClient().from("tools").delete().eq("id", id);

  if (error) {
    throw error;
  }
}
