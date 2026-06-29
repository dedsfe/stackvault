"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Save,
  Subtitles,
} from "lucide-react";
import type { DesignDocument } from "@/types/design-document";

type VideoScriptPanelProps = {
  toolId: string;
  toolTitle: string;
  initialScript: DesignDocument | null;
};

export function VideoScriptPanel({
  toolId,
  toolTitle,
  initialScript,
}: VideoScriptPanelProps) {
  const [content, setContent] = useState(initialScript?.content_md ?? "");
  const [savedScript, setSavedScript] = useState<DesignDocument | null>(
    initialScript,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingTranscript, setIsFetchingTranscript] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [transcriptSource, setTranscriptSource] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileName = `${toolTitle.replace(/\s+/g, "-").toLowerCase()}-script.txt`;

  const fetchTranscript = useCallback(async ({ silent = false } = {}) => {
    try {
      setError(null);
      setIsFetchingTranscript(true);

      const response = await fetch(`/api/tools/${toolId}/video-script`);
      const payload = (await response.json()) as
        | {
            content: string;
            language: string;
            trackName: string;
          }
        | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Não foi possível puxar o script do vídeo.",
        );
      }

      const transcript = payload as {
        content: string;
        language: string;
        trackName: string;
      };
      setContent(transcript.content);
      setTranscriptSource(`${transcript.trackName} · ${transcript.language}`);
    } catch (caughtError) {
      if (!silent) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Não foi possível puxar o script do vídeo.",
        );
      }
    } finally {
      setIsFetchingTranscript(false);
    }
  }, [toolId]);

  useEffect(() => {
    if (initialScript || content.trim()) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void fetchTranscript({ silent: true });
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [content, fetchTranscript, initialScript]);

  const saveScript = async () => {
    try {
      setError(null);
      setIsSaving(true);

      const response = await fetch(`/api/tools/${toolId}/video-script`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const payload = (await response.json()) as
        | DesignDocument
        | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Não foi possível salvar o script.",
        );
      }

      setSavedScript(payload as DesignDocument);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Não foi possível salvar o script.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const copyScript = async () => {
    if (!content.trim()) {
      return;
    }

    await navigator.clipboard.writeText(content);
    setIsCopied(true);
    window.setTimeout(() => setIsCopied(false), 1200);
  };

  const downloadScript = () => {
    if (!content.trim()) {
      return;
    }

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-[12px] border border-[#d8d8cc] bg-white p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
            Video Script
          </p>
          <h2 className="mt-2 text-lg font-semibold text-[#1f1f1f]">
            Script do vídeo
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#55554f]">
            Escreva ou cole a transcrição, roteiro, ganchos e observações do
            vídeo em um arquivo de texto.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fetchTranscript()}
            disabled={isFetchingTranscript || isSaving}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d8d8cc] px-4 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isFetchingTranscript ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Subtitles className="size-4" />
            )}
            Puxar script
          </button>
          <button
            type="button"
            onClick={saveScript}
            disabled={isSaving || isFetchingTranscript || !content.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Salvar script
          </button>
        </div>
      </div>

      <div className="mt-5">
        <label className="block">
          <span className="sr-only">Script do vídeo</span>
          <textarea
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              setError(null);
            }}
            placeholder="Cole a transcrição ou escreva o script aqui..."
            rows={14}
            className="w-full resize-y rounded-[10px] border border-[#d8d8cc] bg-[#fffef9] px-4 py-3 font-mono text-sm leading-6 text-[#1f1f1f] outline-none transition placeholder:text-[#9a9a8f] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
          />
        </label>
      </div>

      {isFetchingTranscript ? (
        <p className="mt-3 rounded-md border border-[#d8d8cc] bg-[#f5f5ee] px-3 py-2 text-sm text-[#55554f]">
          Buscando legendas públicas do YouTube...
        </p>
      ) : null}

      {error ? (
        <p className="mt-3 rounded-md border border-[#e5b5b0] bg-white px-3 py-2 text-sm text-[#b42318]">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex min-w-0 items-center gap-2 text-sm text-[#7a7a70]">
          <FileText className="size-4 shrink-0" />
          <span className="truncate">
            {savedScript
              ? `Último arquivo salvo em ${new Date(savedScript.created_at).toLocaleString("pt-BR")}`
              : transcriptSource
                ? `Script puxado de ${transcriptSource}. Revise e salve.`
              : "Nenhum script salvo ainda."}
          </span>
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyScript}
            disabled={!content.trim()}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {isCopied ? "Copiado" : "Copiar"}
          </button>
          <button
            type="button"
            onClick={downloadScript}
            disabled={!content.trim()}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download className="size-4" />
            Baixar .txt
          </button>
        </div>
      </div>
    </section>
  );
}
