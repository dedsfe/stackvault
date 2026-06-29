import { supabase } from "@/lib/supabase";
import { isUuid } from "@/lib/db/ids";
import type {
  ProjectNote,
  ProjectNoteInsert,
  ProjectNoteUpdate,
} from "@/types/project-note";

function getClient() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return supabase;
}

function isMissingTableError(error: { code?: string } | null): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

export async function getProjectNotes(projectId: string): Promise<ProjectNote[]> {
  if (!isUuid(projectId)) {
    return [];
  }

  const { data, error } = await getClient()
    .from("project_notes")
    .select("*")
    .eq("project_id", projectId)
    .order("updated_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) {
      return [];
    }
    throw error;
  }

  return data ?? [];
}

export async function getProjectNoteById(id: string): Promise<ProjectNote | null> {
  if (!isUuid(id)) {
    return null;
  }

  const { data, error } = await getClient()
    .from("project_notes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function createProjectNote(input: ProjectNoteInsert): Promise<ProjectNote> {
  const { data, error } = await getClient()
    .from("project_notes")
    .insert({
      title: input.title ?? "New Note",
      content_md: input.content_md ?? "",
      project_id: input.project_id,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateProjectNote(
  id: string,
  input: ProjectNoteUpdate,
): Promise<ProjectNote> {
  if (!isUuid(id)) {
    throw new Error("Invalid note id.");
  }

  const { data, error } = await getClient()
    .from("project_notes")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteProjectNote(id: string): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Invalid note id.");
  }

  const { error } = await getClient().from("project_notes").delete().eq("id", id);

  if (error) {
    throw error;
  }
}
