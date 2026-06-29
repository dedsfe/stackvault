"use client";

import type { FormEvent } from "react";
import { useEffect, useState, useRef } from "react";
import { Check, Loader2, X } from "lucide-react";
import {
  PROJECT_STATUSES,
  PROJECT_TYPES,
  projectStatusLabel,
  projectTypeLabel,
  type Project,
  type ProjectStatus,
  type ProjectType,
  type ProjectUpdate,
} from "@/types/project";

type EditableProjectFields = {
  name: string;
  description: string;
  cover_image_url: string;
  logo_url: string;
  type: ProjectType;
  status: ProjectStatus;
  stack: string;
  github_url: string;
  live_url: string;
  app_store_url: string;
  figma_url: string;
};

type EditProjectModalProps = {
  open: boolean;
  project: Project;
  onClose: () => void;
  onSave: (update: ProjectUpdate) => Promise<void>;
};

function toFields(project: Project): EditableProjectFields {
  return {
    name: project.name ?? "",
    description: project.description ?? "",
    cover_image_url: project.cover_image_url ?? "",
    logo_url: project.logo_url ?? "",
    type: project.type ?? "app",
    status: project.status ?? "idea",
    stack: (project.stack ?? []).join(", "),
    github_url: project.github_url ?? "",
    live_url: project.live_url ?? "",
    app_store_url: project.app_store_url ?? "",
    figma_url: project.figma_url ?? "",
  };
}

export function EditProjectModal({
  open,
  project,
  onClose,
  onSave,
}: EditProjectModalProps) {
  const [fields, setFields] = useState<EditableProjectFields>(() =>
    toFields(project),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const setField = <Key extends keyof EditableProjectFields>(
    key: Key,
    value: EditableProjectFields[Key],
  ) => {
    setFields((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!fields.name.trim()) {
      setError("Dê um nome ao projeto antes de salvar.");
      return;
    }

    try {
      setError(null);
      setIsSaving(true);
      await onSave({
        name: fields.name.trim(),
        description: fields.description.trim() || null,
        cover_image_url: fields.cover_image_url.trim() || null,
        logo_url: fields.logo_url.trim() || null,
        type: fields.type,
        status: fields.status,
        stack: fields.stack
          .split(",")
          .map((tech) => tech.trim())
          .filter(Boolean),
        github_url: fields.github_url.trim() || null,
        live_url: fields.live_url.trim() || null,
        app_store_url: fields.app_store_url.trim() || null,
        figma_url: fields.figma_url.trim() || null,
      });
      onClose();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Nao foi possivel salvar o projeto.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(31,31,31,0.12)] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Editar projeto"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[10px] border border-[#d8d8cc] bg-white p-6 shadow-[0_18px_48px_rgba(31,31,31,0.08)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1f1f1f]">
              Editar projeto
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#55554f]">
              Atualize capa, logo, metadados e links do projeto.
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
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Nome"
              value={fields.name}
              required
              onChange={(value) => {
                setField("name", value);
                setError(null);
              }}
              className="sm:col-span-2"
            />
            <TextAreaField
              label="Descrição"
              value={fields.description}
              onChange={(value) => setField("description", value)}
              className="sm:col-span-2"
            />
            <SelectField
              label="Tipo"
              value={fields.type}
              options={PROJECT_TYPES}
              renderLabel={(value) => projectTypeLabel(value as ProjectType)}
              onChange={(value) => setField("type", value as ProjectType)}
            />
            <SelectField
              label="Status"
              value={fields.status}
              options={PROJECT_STATUSES}
              renderLabel={(value) =>
                projectStatusLabel(value as ProjectStatus)
              }
              onChange={(value) => setField("status", value as ProjectStatus)}
            />
            <TextField
              label="Stack"
              value={fields.stack}
              placeholder="Swift, SwiftUI, Supabase"
              onChange={(value) => setField("stack", value)}
              className="sm:col-span-2"
            />
            <ImageUploadField
              label="Cover image URL"
              value={fields.cover_image_url}
              onChange={(value) => setField("cover_image_url", value)}
            />
            <ImageUploadField
              label="Logo URL"
              value={fields.logo_url}
              onChange={(value) => setField("logo_url", value)}
            />
            <TextField
              label="GitHub URL"
              value={fields.github_url}
              placeholder="https://github.com/..."
              onChange={(value) => setField("github_url", value)}
            />
            <TextField
              label="Live URL"
              value={fields.live_url}
              placeholder="https://..."
              onChange={(value) => setField("live_url", value)}
            />
            <TextField
              label="App Store URL"
              value={fields.app_store_url}
              placeholder="https://apps.apple.com/..."
              onChange={(value) => setField("app_store_url", value)}
            />
            <TextField
              label="Figma URL"
              value={fields.figma_url}
              placeholder="https://figma.com/..."
              onChange={(value) => setField("figma_url", value)}
            />
          </div>

          {error ? (
            <p className="rounded-md border border-[#e5b5b0] bg-white px-3 py-2 text-sm text-[#b42318]">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 border-t border-[#eeeee6] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-md border border-[#d8d8cc] px-4 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving || !fields.name.trim()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Check className="size-4" />
              )}
              Salvar alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
};

function TextField({
  label,
  value,
  onChange,
  placeholder,
  required,
  className,
}: TextFieldProps) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="text-sm font-medium text-[#55554f]">
        {label}
        {required ? <span className="text-[#b42318]"> *</span> : null}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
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
    <label className={`block ${className ?? ""}`}>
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
  onChange: (value: string) => void;
  renderLabel?: (value: string) => string;
};

function SelectField({
  label,
  value,
  options,
  onChange,
  renderLabel,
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

type ImageUploadFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

function ImageUploadField({
  label,
  value,
  onChange,
  className,
}: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("A imagem deve ter no máximo 5MB.");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
      }
      setIsUploading(false);
    };
    reader.onerror = () => {
      alert("Erro ao ler imagem.");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <label className={`block ${className ?? ""}`}>
      <span className="text-sm font-medium text-[#55554f] flex justify-between">
        {label}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="text-[#ff5a1f] hover:underline"
        >
          {isUploading ? "Carregando..." : "Fazer Upload"}
        </button>
      </span>
      <input
        type="file"
        accept="image/png, image/jpeg, image/gif, image/webp"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://... ou base64"
        className="mt-2 h-10 w-full rounded-md border border-[#d8d8cc] bg-white px-3 text-sm text-[#1f1f1f] outline-none transition placeholder:text-[#7a7a70] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
      />
    </label>
  );
}
