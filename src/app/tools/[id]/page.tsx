import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { DesignMdPanel } from "@/components/design/DesignMdPanel";
import { MarkdownPreview } from "@/components/design/MarkdownPreview";
import { VideoScriptPanel } from "@/components/video/VideoScriptPanel";
import { getDesignDocumentsByTool } from "@/lib/db/design-documents";
import { getJobsByTool, getLatestDesignMdJob } from "@/lib/db/ai-jobs";
import { getToolById } from "@/lib/db/tools";
import type { ToolContentType, ToolPricing, ToolStatus } from "@/types/tool";

const statusLabels: Record<ToolStatus, string> = {
  saved: "Salvo",
  testing: "Quero testar",
  favorite: "Favorito",
  using: "Em uso",
  rejected: "Rejeitado",
};

const pricingLabels: Record<ToolPricing, string> = {
  free: "Free",
  freemium: "Freemium",
  paid: "Paid",
  unknown: "Unknown",
};

const contentTypeLabels: Record<ToolContentType, string> = {
  tool: "Ferramenta",
  site: "Site",
  article: "Artigo",
  video: "Vídeo",
  youtube_video: "YouTube video",
  other: "Outro",
};

type ToolDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({
  params,
}: ToolDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const tool = await getToolById(id);
  return {
    title: tool?.title ?? "Tool details",
  };
}

export default async function ToolDetailPage({ params }: ToolDetailPageProps) {
  const { id } = await params;
  const tool = await getToolById(id);

  if (!tool) {
    notFound();
  }

  const jobs = await getJobsByTool(tool.id);
  const latestDesignJob = await getLatestDesignMdJob(tool.id);
  const designDocuments = await getDesignDocumentsByTool(tool.id);
  const targetUrl = tool.canonical_url ?? tool.url;
  const host = new URL(targetUrl).hostname.replace("www.", "");
  const faviconUrl =
    tool.favicon_url ?? `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  const isVideo =
    tool.content_type === "youtube_video" || tool.content_type === "video";
  const latestVideoScript =
    designDocuments.find((document) =>
      document.title.toLowerCase().includes("script"),
    ) ?? null;

  return (
    <main className="min-h-screen bg-[#f5f5ee] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-[1120px]">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#55554f] transition hover:text-[#1f1f1f]"
        >
          <ChevronLeft className="size-4" />
          Voltar para as ferramentas
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="space-y-6">
            <article className="rounded-[12px] border border-[#d8d8cc] bg-white p-6">
              <div className="flex items-start gap-3">
                <img
                  src={faviconUrl}
                  alt=""
                  className="mt-0.5 size-6 shrink-0 rounded-sm"
                />
                <div className="min-w-0">
                  <h1 className="truncate text-2xl font-bold tracking-tight text-[#1f1f1f]">
                    {tool.title ?? host}
                  </h1>
                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-sm text-[#7a7a70] transition hover:text-[#1f1f1f]"
                  >
                    {targetUrl}
                    <ArrowUpRight className="size-4" />
                  </a>
                </div>
              </div>

              <p className="mt-5 max-w-2xl text-base leading-7 text-[#55554f]">
                {tool.description || "Sem descricao salva."}
              </p>

              {tool.image_url ? (
                <div className="mt-6 overflow-hidden rounded-[10px] border border-[#d8d8cc]">
                  <img src={tool.image_url} alt="" className="h-auto w-full" />
                </div>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-2">
                {tool.category ? <Pill label={tool.category} /> : null}
                {(tool.tags ?? []).map((tag) => (
                  <Pill key={tag} label={tag} />
                ))}
              </div>

              <div className="mt-6 rounded-[10px] border border-[#d8d8cc] bg-[#fffef9] p-4">
                <p className="text-sm font-medium text-[#55554f]">Notas</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#1f1f1f]">
                  {tool.notes || "Nenhuma nota pessoal registrada."}
                </p>
              </div>
            </article>

            {isVideo ? (
              <VideoScriptPanel
                toolId={tool.id}
                toolTitle={tool.title ?? host}
                initialScript={latestVideoScript}
              />
            ) : (
              <DesignMdPanel
                toolId={tool.id}
                toolTitle={tool.title ?? host}
                latestJob={latestDesignJob}
                initialJobs={jobs}
                designDocuments={designDocuments}
              />
            )}

            <section className="rounded-[12px] border border-[#d8d8cc] bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
                    {isVideo ? "Video Files" : "Design Documents"}
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-[#1f1f1f]">
                    {isVideo ? "Arquivos salvos" : "Documentos gerados"}
                  </h2>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {designDocuments.length === 0 ? (
                  <p className="text-sm leading-6 text-[#55554f]">
                    {isVideo
                      ? "Nenhum script salvo ainda."
                      : "Nenhum DESIGN.md salvo ainda."}
                  </p>
                ) : (
                  designDocuments.map((document) => (
                    <article
                      id={`design-${document.id}`}
                      key={document.id}
                      className="rounded-[10px] border border-[#d8d8cc] bg-[#fffef9] p-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-sm font-semibold text-[#1f1f1f]">
                            {document.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#7a7a70]">
                            {new Date(document.created_at).toLocaleString("pt-BR")}
                          </p>
                        </div>
                        <Link
                          href={`#design-${document.id}`}
                          className="text-xs font-medium text-[#ff5a1f] transition hover:text-[#e64d19]"
                        >
                          {isVideo ? "Ver arquivo" : "Ver preview"}
                        </Link>
                      </div>
                      <div className="mt-3">
                        <MarkdownPreview value={document.content_md} />
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          </section>

          <aside className="space-y-4">
            <section className="rounded-[12px] border border-[#d8d8cc] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
                Metadados
              </p>
              <dl className="mt-4 space-y-4 text-sm">
                <Row
                  label="Status"
                  value={statusLabels[tool.status ?? "saved"]}
                />
                <Row
                  label="Pricing"
                  value={pricingLabels[tool.pricing ?? "unknown"]}
                />
                <Row
                  label="Tipo"
                  value={contentTypeLabels[tool.content_type ?? "tool"]}
                />
                <Row
                  label="Rating"
                  value={tool.rating ? `${tool.rating}/5` : "Sem avaliação"}
                />
                <Row label="Categoria" value={tool.category || "Sem categoria"} />
                <Row label="Canonical URL" value={tool.canonical_url || targetUrl} />
              </dl>
            </section>

            <section className="rounded-[12px] border border-[#d8d8cc] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
                Acoes
              </p>
              <div className="mt-4 space-y-3">
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19]"
                >
                  {isVideo ? "Ver vídeo" : "Abrir site"}
                </a>
                <button
                  type="button"
                  className="inline-flex h-10 w-full items-center justify-center rounded-md border border-[#d8d8cc] px-4 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee]"
                >
                  Atualizar metadados
                </button>
              </div>
            </section>

            <section className="rounded-[12px] border border-[#d8d8cc] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
                Jobs recentes
              </p>
              <div className="mt-4 space-y-2">
                {jobs.length === 0 ? (
                  <p className="text-sm leading-6 text-[#55554f]">
                    Nenhum job ainda.
                  </p>
                ) : (
                  jobs.slice(0, 5).map((job) => (
                    <div
                      key={job.id}
                      className="rounded-md border border-[#d8d8cc] bg-[#fffef9] px-3 py-2 text-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium text-[#1f1f1f]">
                          {job.type}
                        </span>
                        <span className="text-xs text-[#7a7a70]">{job.status}</span>
                      </div>
                      {job.error_message ? (
                        <p className="mt-1 text-xs text-[#b42318]">
                          {job.error_message}
                        </p>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-[#deded2] bg-[#f1f1e8] px-2.5 py-0.5 text-xs text-[#55554f]">
      {label}
    </span>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#eeeee6] pb-3 last:border-b-0 last:pb-0">
      <dt className="text-[#7a7a70]">{label}</dt>
      <dd className="max-w-[180px] text-right font-medium text-[#1f1f1f]">
        {value}
      </dd>
    </div>
  );
}
