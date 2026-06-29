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

export type DesignDocumentInsert = {
  user_id?: string | null;
  tool_id?: string | null;
  ai_job_id?: string | null;
  title: string;
  content_md: string;
  source_url?: string | null;
};
