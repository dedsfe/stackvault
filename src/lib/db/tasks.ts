import { supabase } from "../supabase";

export type Task = {
  id: string;
  project_id: string;
  title: string;
  is_completed: boolean;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  // joined fields
  projects?: {
    name: string;
    logo_url: string | null;
  };
};

export type TaskInsert = Omit<Task, "id" | "created_at" | "updated_at" | "projects">;
export type TaskUpdate = Partial<TaskInsert>;

function getClient() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return supabase;
}

export async function getProjectTasks(projectId: string): Promise<Task[]> {
  const client = getClient();
  const { data, error } = await client
    .from("tasks")
    .select("*, projects(name, logo_url)")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Task[];
}

export async function getAllTasks(): Promise<Task[]> {
  const client = getClient();
  const { data, error } = await client
    .from("tasks")
    .select("*, projects(name, logo_url)")
    .order("created_at", { ascending: false });

  if (error) {
    // If the table doesn't exist yet, just return empty to avoid breaking UI during setup
    if (error.code === "42P01") {
      return [];
    }
    throw error;
  }
  return data as Task[];
}

export async function createTask(task: TaskInsert): Promise<Task> {
  const client = getClient();
  const { data, error } = await client
    .from("tasks")
    .insert(task)
    .select("*, projects(name, logo_url)")
    .single();

  if (error) throw error;
  return data as Task;
}

export async function updateTask(id: string, updates: TaskUpdate): Promise<Task> {
  const client = getClient();
  const { data, error } = await client
    .from("tasks")
    .update(updates)
    .eq("id", id)
    .select("*, projects(name, logo_url)")
    .single();

  if (error) throw error;
  return data as Task;
}

export async function deleteTask(id: string): Promise<void> {
  const client = getClient();
  const { error } = await client.from("tasks").delete().eq("id", id);
  if (error) throw error;
}
