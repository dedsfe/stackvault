export type ToolStatus =
  | "saved"
  | "testing"
  | "favorite"
  | "using"
  | "rejected";

export type ToolPricing = "free" | "freemium" | "paid" | "unknown";

export type ToolContentType =
  | "tool"
  | "site"
  | "article"
  | "video"
  | "youtube_video"
  | "other";

export type Tool = {
  id: string;
  user_id: string | null;
  url: string;
  canonical_url: string | null;
  title: string | null;
  description: string | null;
  image_url: string | null;
  favicon_url: string | null;
  category: string | null;
  tags: string[] | null;
  notes: string | null;
  pricing: ToolPricing | null;
  status: ToolStatus | null;
  rating: number | null;
  content_type: ToolContentType | null;
  created_at: string;
  updated_at: string;
};

export type ToolInsert = {
  user_id?: string | null;
  url: string;
  canonical_url?: string | null;
  title?: string | null;
  description?: string | null;
  image_url?: string | null;
  favicon_url?: string | null;
  category?: string | null;
  tags?: string[] | null;
  notes?: string | null;
  pricing?: ToolPricing | null;
  status?: ToolStatus | null;
  rating?: number | null;
  content_type?: ToolContentType | null;
};

export type ToolUpdate = Partial<ToolInsert>;

export type ExtractedUrlMetadata = {
  url: string;
  canonical_url: string;
  title: string;
  description: string;
  image_url: string;
  favicon_url: string;
  content_type?: ToolContentType;
};
