"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import {
  PROJECT_STATUSES,
  PROJECT_TYPES,
  projectStatusLabel,
  projectTypeLabel,
  type ProjectInsert,
  type ProjectStatus,
  type ProjectType,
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

const emptyFields: EditableProjectFields = {
  name: "",
  description: "",
  cover_image_url: "",
  logo_url: "",
  type: "app",
  status: "idea",
  stack: "",
  github_url: "",
  live_url: "",
  app_store_url: "",
  figma_url: "",
};

type NewProjectModalProps = {
  open: boolean;
  onClose: () => void;
  onCreateProject: (project: ProjectInsert) => Promise<void>;
};

export function NewProjectModal({
  open,
  onClose,
  onCreateProject,
}: NewProjectModalProps) {
  const [fields, setFields] = useState<EditableProjectFields>(emptyFields);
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
      await onCreateProject({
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
      setFields(emptyFields);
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
      aria-label="Novo projeto"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[10px] border border-[#d8d8cc] bg-white p-6 shadow-[0_18px_48px_rgba(31,31,31,0.08)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1f1f1f]">
              Novo projeto
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#55554f]">
              Guarde decisões, aprendizados e onboarding de um projeto pessoal.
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
              placeholder="Oração Diária"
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
              placeholder="App iOS para criar o hábito de oração."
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
            <TextField
              label="Cover image URL"
              value={fields.cover_image_url}
              placeholder="https://..."
              onChange={(value) => setField("cover_image_url", value)}
            />
            <TextField
              label="Logo URL"
              value={fields.logo_url}
              placeholder="https://..."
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
                <Plus className="size-4" />
              )}
              Criar projeto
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
