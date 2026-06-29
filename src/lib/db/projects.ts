import { supabase } from "@/lib/supabase";
import { isUuid } from "@/lib/db/ids";
import {
  projectSlug,
  type Project,
  type ProjectInsert,
  type ProjectUpdate,
} from "@/types/project";

function getClient() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return supabase;
}

export async function getProjects(): Promise<Project[]> {
  const { data, error } = await getClient()
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function getProjectById(id: string): Promise<Project | null> {
  if (!isUuid(id)) {
    return null;
  }

  const { data, error } = await getClient()
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function createProject(input: ProjectInsert): Promise<Project> {
  const { data, error } = await getClient()
    .from("projects")
    .insert({
      type: "app",
      status: "idea",
      stack: [],
      content_md: "",
      slug: input.slug ?? (input.name ? projectSlug(input.name) : null),
      ...input,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateProject(
  id: string,
  input: ProjectUpdate,
): Promise<Project> {
  if (!isUuid(id)) {
    throw new Error("Invalid project id.");
  }

  const { data, error } = await getClient()
    .from("projects")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteProject(id: string): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Invalid project id.");
  }

  const { error } = await getClient().from("projects").delete().eq("id", id);

  if (error) {
    throw error;
  }
}

export async function updateProjectContent(
  id: string,
  content_md: string,
): Promise<Project> {
  return updateProject(id, { content_md });
}
