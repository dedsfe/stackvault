import { getSupabaseServerClient } from "@/lib/supabase";
import { isUuid } from "@/lib/db/ids";
import type { DesignDocument, DesignDocumentInsert } from "@/types/design-document";

function getClient() {
  return getSupabaseServerClient();
}

function isMissingTableError(error: { code?: string } | null): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

export async function createDesignDocument(data: DesignDocumentInsert): Promise<DesignDocument> {
  const { data: document, error } = await getClient()
    .from("design_documents")
    .insert(data)
    .select("*")
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      throw new Error("The design_documents table does not exist. Run supabase/schema.sql.");
    }

    throw error;
  }

  return document as DesignDocument;
}

export async function getDesignDocumentsByTool(toolId: string): Promise<DesignDocument[]> {
  if (!isUuid(toolId)) {
    return [];
  }

  const { data, error } = await getClient()
    .from("design_documents")
    .select("*")
    .eq("tool_id", toolId)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) {
      return [];
    }

    throw error;
  }

  return (data ?? []) as DesignDocument[];
}

export async function getDesignDocumentById(id: string): Promise<DesignDocument | null> {
  if (!isUuid(id)) {
    return null;
  }

  const { data, error } = await getClient()
    .from("design_documents")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) {
      return null;
    }

    throw error;
  }

  return data as DesignDocument | null;
}
