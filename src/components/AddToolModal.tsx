"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { Eye, Link2, Loader2, Plus, X } from "lucide-react";
import type {
  ExtractedUrlMetadata,
  ToolContentType,
  ToolInsert,
  ToolPricing,
  ToolStatus,
} from "@/lib/types";

const statusOptions: ToolStatus[] = [
  "saved",
  "testing",
  "favorite",
  "using",
  "rejected",
];

const pricingOptions: ToolPricing[] = ["unknown", "free", "freemium", "paid"];
const contentTypeOptions: ToolContentType[] = [
  "tool",
  "site",
  "article",
  "video",
  "youtube_video",
  "other",
];

const contentTypeLabels: Record<ToolContentType, string> = {
  tool: "Ferramenta",
  site: "Site",
  article: "Artigo",
  video: "Video",
  youtube_video: "YouTube video",
  other: "Outro",
};

type EditableToolFields = {
  url: string;
  canonical_url: string;
  title: string;
  description: string;
  image_url: string;
  favicon_url: string;
  category: string;
  tags: string;
  notes: string;
  status: ToolStatus;
  pricing: ToolPricing;
  content_type: ToolContentType;
  rating: string;
};

type AddToolModalProps = {
  open: boolean;
  initialUrl: string;
  initialMetadata: ExtractedUrlMetadata | null;
  onClose: () => void;
  onCreateTool: (tool: ToolInsert) => Promise<void>;
};

const emptyFields: EditableToolFields = {
  url: "",
  canonical_url: "",
  title: "",
  description: "",
  image_url: "",
  favicon_url: "",
  category: "Development",
  tags: "",
  notes: "",
  status: "saved",
  pricing: "unknown",
  content_type: "tool",
  rating: "",
};

export function AddToolModal({
  open,
  initialUrl,
  initialMetadata,
  onClose,
  onCreateTool,
}: AddToolModalProps) {
  const [fields, setFields] = useState<EditableToolFields>({
    ...emptyFields,
    url: initialMetadata?.url ?? initialUrl,
    canonical_url: initialMetadata?.canonical_url ?? initialUrl,
    title: initialMetadata?.title ?? "",
    description: initialMetadata?.description ?? "",
    image_url: initialMetadata?.image_url ?? "",
    favicon_url: initialMetadata?.favicon_url ?? "",
    category:
      initialMetadata?.content_type === "youtube_video" ? "Video" : "Development",
    tags: initialMetadata?.content_type === "youtube_video" ? "youtube, video" : "",
    content_type: initialMetadata?.content_type ?? "tool",
  });
  const [preview, setPreview] = useState<ExtractedUrlMetadata | null>(
    initialMetadata,
  );
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return null;
  }

  const setField = <Key extends keyof EditableToolFields>(
    key: Key,
    value: EditableToolFields[Key],
  ) => {
    setFields((current) => ({ ...current, [key]: value }));
  };

  const extractPreview = async (targetUrl = fields.url) => {
    if (!targetUrl.trim()) {
      setError("Cole uma URL antes de adicionar.");
      return;
    }

    try {
      setError(null);
      setPreview(null);
      setIsExtracting(true);

      const response = await fetch("/api/extract-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });
      const payload = (await response.json()) as
        | ExtractedUrlMetadata
        | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Nao foi possivel extrair os metadados.",
        );
      }

      const metadata = payload as ExtractedUrlMetadata;
      setPreview(metadata);
      setFields((current) => ({
        ...current,
        url: metadata.url,
        canonical_url: metadata.canonical_url,
        title: metadata.title,
        description: metadata.description,
        image_url: metadata.image_url,
        favicon_url: metadata.favicon_url,
        category:
          metadata.content_type === "youtube_video" ? "Video" : current.category,
        tags:
          metadata.content_type === "youtube_video"
            ? mergeCsvTags(current.tags, ["youtube", "video"])
            : current.tags,
        content_type: metadata.content_type ?? current.content_type,
      }));
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, "Nao foi possivel extrair os metadados."));
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedUrl = normalizeToolUrl(fields.url);
    if (!normalizedUrl) {
      setError("Cole uma URL valida antes de salvar.");
      return;
    }

    const rating = fields.rating ? Number(fields.rating) : null;
    if (rating !== null && (rating < 1 || rating > 5)) {
      setError("Rating precisa estar entre 1 e 5.");
      return;
    }

    try {
      setError(null);
      setIsSaving(true);
      await onCreateTool({
        url: normalizedUrl,
        canonical_url: fields.canonical_url || normalizedUrl,
        title: fields.title || null,
        description: fields.description || null,
        image_url: fields.image_url || null,
        favicon_url: fields.favicon_url || null,
        category: fields.category || null,
        tags: fields.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        notes: fields.notes || null,
        status: fields.status,
        pricing: fields.pricing,
        content_type: fields.content_type,
        rating,
      });
      setFields(emptyFields);
      setPreview(null);
      onClose();
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, "Nao foi possivel salvar a ferramenta."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(31,31,31,0.12)] p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[10px] border border-[#d8d8cc] bg-white p-6 shadow-[0_18px_48px_rgba(31,31,31,0.08)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1f1f1f]">
              Adicionar ferramenta
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#55554f]">
              Cole um link, revise os dados extraidos e salve no seu vault.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-md border border-[#d8d8cc] p-2 text-[#55554f] transition hover:bg-[#f5f5ee]"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="block">
              <span className="text-sm font-medium text-[#55554f]">URL</span>
              <div className="relative mt-2">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7a7a70]" />
                <input
                  value={fields.url}
                  onChange={(event) => {
                    setField("url", event.target.value);
                    setPreview(null);
                    setError(null);
                  }}
                  onPaste={(event) => {
                    const pastedUrl = event.clipboardData.getData("text");
                    if (pastedUrl.trim()) {
                      window.setTimeout(() => extractPreview(pastedUrl), 0);
                    }
                  }}
                  placeholder="https://exemplo.com"
                  className="h-11 w-full rounded-md border border-[#d8d8cc] bg-white pl-10 pr-3 text-sm text-[#1f1f1f] outline-none transition placeholder:text-[#7a7a70] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
                />
              </div>
            </label>

            <button
              type="button"
              onClick={() => extractPreview()}
              disabled={isExtracting || isSaving || !fields.url.trim()}
              className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#d8d8cc] px-4 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isExtracting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Eye className="size-4" />
              )}
              Extrair
            </button>
          </div>

          {isExtracting ? (
            <p className="rounded-md border border-[#d8d8cc] bg-[#f5f5ee] px-3 py-2 text-sm text-[#55554f]">
              Buscando titulo, descricao, imagem e favicon...
            </p>
          ) : null}

          {preview ? (
            <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
              <div className="rounded-[10px] border border-[#d8d8cc] bg-[#fffef9] p-4">
                <div className="flex items-start gap-3">
                  {fields.favicon_url ? (
                    <img
                      src={fields.favicon_url}
                      alt=""
                      className="mt-1 size-5 shrink-0 rounded-sm"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[#1f1f1f]">
                      {fields.title || "Titulo nao encontrado"}
                    </h3>
                    <p className="mt-1 truncate text-xs text-[#7a7a70]">
                      {fields.url}
                    </p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-5 text-sm leading-5 text-[#55554f]">
                  {fields.description || "Descricao nao encontrada."}
                </p>
                {fields.canonical_url && fields.canonical_url !== fields.url ? (
                  <p className="mt-3 truncate text-xs text-[#7a7a70]">
                    Canonical: {fields.canonical_url}
                  </p>
                ) : null}
                {fields.image_url ? (
                  <p className="mt-4 truncate text-xs text-[#7a7a70]">
                    Imagem: {fields.image_url}
                  </p>
                ) : (
                  <p className="mt-4 text-xs text-[#7a7a70]">
                    Sem imagem extraida. Voce ainda pode salvar.
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Titulo"
                  value={fields.title}
                  onChange={(value) => setField("title", value)}
                />
                <TextField
                  label="Categoria"
                  value={fields.category}
                  onChange={(value) => setField("category", value)}
                />
                <SelectField
                  label="Tipo do item"
                  value={fields.content_type}
                  options={contentTypeOptions}
                  renderLabel={(value) =>
                    contentTypeLabels[value as ToolContentType]
                  }
                  onChange={(value) =>
                    setField("content_type", value as ToolContentType)
                  }
                />
                <TextAreaField
                  label="Descricao"
                  value={fields.description}
                  onChange={(value) => setField("description", value)}
                  className="sm:col-span-2"
                />
                <TextField
                  label="Tags"
                  value={fields.tags}
                  placeholder="ai, design, dev"
                  onChange={(value) => setField("tags", value)}
                />
                <TextField
                  label="Rating"
                  value={fields.rating}
                  placeholder="1 a 5"
                  type="number"
                  min={1}
                  max={5}
                  onChange={(value) => setField("rating", value)}
                />
                <SelectField
                  label="Status"
                  value={fields.status}
                  options={statusOptions}
                  onChange={(value) => setField("status", value as ToolStatus)}
                />
                <SelectField
                  label="Pricing"
                  value={fields.pricing}
                  options={pricingOptions}
                  onChange={(value) =>
                    setField("pricing", value as ToolPricing)
                  }
                />
                <TextAreaField
                  label="Nota pessoal"
                  value={fields.notes}
                  placeholder="Por que vale salvar essa ferramenta?"
                  onChange={(value) => setField("notes", value)}
                  className="sm:col-span-2"
                />
              </div>
            </div>
          ) : null}

          {error ? (
            <p className="rounded-md border border-[#e5b5b0] bg-white px-3 py-2 text-sm text-[#b42318]">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 border-t border-[#eeeeE6] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-md border border-[#d8d8cc] px-4 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving || isExtracting || !fields.url.trim()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function normalizeToolUrl(rawUrl: string): string | null {
  if (!rawUrl.trim()) {
    return null;
  }

  try {
    const url = new URL(
      rawUrl.trim().startsWith("http")
        ? rawUrl.trim()
        : `https://${rawUrl.trim()}`,
    );

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function mergeCsvTags(currentTags: string, nextTags: string[]): string {
  const tags = new Set(
    currentTags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  );

  for (const tag of nextTags) {
    tags.add(tag);
  }

  return Array.from(tags).join(", ");
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (error && typeof error === "object" && "message" in error) {
    const message = error.message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  min?: number;
  max?: number;
};

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  max,
}: TextFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-[#55554f]">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type={type}
        min={min}
        max={max}
        className="mt-2 h-10 w-full rounded-md border border-[#d8d8cc] bg-white px-3 text-sm text-[#1f1f1f] outline-none transition placeholder:text-[#7a7a70] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
      />
    </label>
  );
}

type TextAreaFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  className,
}: TextAreaFieldProps) {
  return (
    <label className={className}>
      <span className="text-sm font-medium text-[#55554f]">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={3}
        className="mt-2 w-full resize-none rounded-md border border-[#d8d8cc] bg-white px-3 py-2 text-sm text-[#1f1f1f] outline-none transition placeholder:text-[#7a7a70] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
      />
    </label>
  );
}

type SelectFieldProps = {
  label: string;
  value: string;
  options: string[];
  renderLabel?: (value: string) => string;
  onChange: (value: string) => void;
};

function SelectField({
  label,
  value,
  options,
  renderLabel,
  onChange,
}: SelectFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-[#55554f]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full rounded-md border border-[#d8d8cc] bg-white px-3 text-sm text-[#1f1f1f] outline-none transition focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {renderLabel ? renderLabel(option) : option}
          </option>
        ))}
      </select>
    </label>
  );
}
