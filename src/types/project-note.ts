export type ProjectNote = {
  id: string;
  project_id: string;
  title: string;
  content_md: string;
  content_json?: any;
  created_at: string;
  updated_at: string;
};

export type ProjectNoteInsert = {
  project_id: string;
  title?: string;
  content_md?: string;
  content_json?: any;
};

export type ProjectNoteUpdate = Partial<ProjectNoteInsert>;
