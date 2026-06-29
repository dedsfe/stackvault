"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, Loader2, Wand2 } from "lucide-react";
import type { AIJob } from "@/types/ai-job";
import type { DesignDocument } from "@/types/design-document";
import { MarkdownPreview } from "./MarkdownPreview";

type DesignMdPanelProps = {
  toolId: string;
  toolTitle: string;
  initialJobs: AIJob[];
  designDocuments: DesignDocument[];
  latestJob: AIJob | null;
};

export function DesignMdPanel({
  toolId,
  toolTitle,
  initialJobs,
  designDocuments,
  latestJob,
}: DesignMdPanelProps) {
  const [jobs, setJobs] = useState<AIJob[]>(initialJobs);
  const [activeJobId, setActiveJobId] = useState<string | null>(
    latestJob?.id ?? initialJobs[0]?.id ?? null,
  );
  const [isCreating, setIsCreating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeJob = useMemo(
    () => jobs.find((job) => job.id === activeJobId) ?? jobs[0] ?? latestJob ?? null,
    [activeJobId, jobs, latestJob],
  );
  const activeMarkdown =
    activeJob?.output_markdown ?? designDocuments[0]?.content_md ?? "";

  useEffect(() => {
    if (!activeJob || !["pending", "processing"].includes(activeJob.status)) {
      return;
    }

    const interval = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/ai-jobs/${activeJob.id}`);
        if (!response.ok) {
          return;
        }

        const nextJob = (await response.json()) as AIJob;
        setJobs((currentJobs) =>
          [nextJob, ...currentJobs.filter((job) => job.id !== nextJob.id)].sort(
            (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
          ),
        );

        if (nextJob.status === "completed" || nextJob.status === "failed") {
          setActiveJobId(nextJob.id);
        }
      } catch {
        // Keep the last known state; the next tick will retry.
      }
    }, 5000);

    return () => window.clearInterval(interval);
  }, [activeJob]);

  const createJob = async () => {
    try {
      setError(null);
      setIsCreating(true);
      const response = await fetch("/api/ai-jobs/design-md", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolId }),
      });

      const payload = (await response.json()) as AIJob | { error?: string };
      if (!response.ok) {
        throw new Error("error" in payload && payload.error ? payload.error : "Falha ao criar job.");
      }

      const nextJob = payload as AIJob;
      setJobs((currentJobs) =>
        [nextJob, ...currentJobs.filter((job) => job.id !== nextJob.id)].sort(
          (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
        ),
      );
      setActiveJobId(nextJob.id);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Falha ao criar job.",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const copyMarkdown = async () => {
    if (!activeMarkdown) {
      return;
    }

    await navigator.clipboard.writeText(activeMarkdown);
    setIsCopied(true);
    window.setTimeout(() => setIsCopied(false), 1200);
  };

  const downloadMarkdown = () => {
    if (!activeMarkdown) {
      return;
    }

    const blob = new Blob([activeMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${toolTitle.replace(/\s+/g, "-").toLowerCase()}-design.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-[12px] border border-[#d8d8cc] bg-white p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
            Design MD Generator
          </p>
          <h2 className="mt-2 text-lg font-semibold text-[#1f1f1f]">
            Geração de DESIGN.md
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#55554f]">
            Crie um job, deixe o agente local processar e acompanhe o markdown
            gerado aqui.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={createJob}
            disabled={isCreating}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d8d8cc] px-4 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreating ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
            Analyze design
          </button>
          <button
            type="button"
            onClick={createJob}
            disabled={isCreating}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreating ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
            Generate DESIGN.md
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-3">
          {error ? (
            <p className="rounded-md border border-[#e5b5b0] bg-white px-3 py-2 text-sm text-[#b42318]">
              {error}
            </p>
          ) : null}
          <div className="rounded-[10px] border border-[#d8d8cc] bg-[#fffef9] p-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="font-medium text-[#1f1f1f]">Último job</span>
              <span className="text-xs text-[#7a7a70]">
                {activeJob ? activeJob.status : "sem job"}
              </span>
            </div>
            {activeJob?.error_message ? (
              <p className="mt-2 text-xs text-[#b42318]">{activeJob.error_message}</p>
            ) : null}
            {activeJob?.output_markdown ? (
              <div className="mt-4">
                <MarkdownPreview value={activeJob.output_markdown} />
              </div>
            ) : (
              <p className="mt-3 text-sm leading-6 text-[#55554f]">
                {activeJob
                  ? "O agente ainda está processando este job."
                  : "Nenhum markdown gerado ainda."}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyMarkdown}
              disabled={!activeMarkdown}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {isCopied ? "Copiado" : "Copy markdown"}
            </button>
            <button
              type="button"
              onClick={downloadMarkdown}
              disabled={!activeMarkdown}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Download className="size-4" />
              Download .md
            </button>
          </div>
        </div>

        <div className="rounded-[10px] border border-[#d8d8cc] bg-[#fffef9] p-4">
          <p className="text-sm font-medium text-[#1f1f1f]">Jobs recentes</p>
          <div className="mt-3 space-y-2">
            {jobs.length === 0 ? (
              <p className="text-sm leading-6 text-[#55554f]">Sem jobs recentes.</p>
            ) : (
              jobs.slice(0, 6).map((job) => (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => setActiveJobId(job.id)}
                  className={`w-full rounded-md border px-3 py-2 text-left text-sm transition ${
                    activeJobId === job.id
                      ? "border-[#ffc5ad] bg-[#fff0e8]"
                      : "border-[#d8d8cc] bg-white hover:bg-[#f5f5ee]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-[#1f1f1f]">{job.type}</span>
                    <span className="text-xs text-[#7a7a70]">{job.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#7a7a70]">
                    {new Date(job.created_at).toLocaleString("pt-BR")}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
