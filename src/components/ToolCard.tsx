import type { ReactNode } from "react";
import { ArrowUpRight, Play, Star } from "lucide-react";
import Link from "next/link";
import type { Tool, ToolContentType, ToolStatus } from "@/lib/types";

type ToolCardProps = {
  tool: Tool;
};

const statusLabels: Record<ToolStatus, string> = {
  saved: "Salvo",
  testing: "Quero testar",
  favorite: "Favorito",
  using: "Em uso",
  rejected: "Rejeitado",
};

const contentTypeLabels: Record<ToolContentType, string> = {
  tool: "Tool",
  site: "Site",
  article: "Article",
  video: "Video",
  youtube_video: "YouTube",
  other: "Other",
};

export function ToolCard({ tool }: ToolCardProps) {
  const targetUrl = tool.canonical_url ?? tool.url;
  const host = new URL(targetUrl).hostname.replace("www.", "");
  const faviconUrl =
    tool.favicon_url ?? `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  const title = tool.title ?? host;
  const description = tool.description ?? "Sem descricao salva.";
  const tags = tool.tags ?? [];
  const status = tool.status ?? "saved";
  const contentType = tool.content_type ?? "tool";
  const isYoutubeVideo = contentType === "youtube_video";

  return (
    <article className="rounded-[10px] border border-[#d8d8cc] bg-white p-[18px] transition duration-150 hover:border-[#b9b9aa] hover:bg-[#fffef9]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <img
            src={faviconUrl}
            alt=""
            className="mt-0.5 size-5 shrink-0 rounded-sm"
          />
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-[#1f1f1f]">
              <Link
                href={`/tools/${tool.id}`}
                className="transition hover:text-[#e64d19]"
              >
                {title}
              </Link>
            </h3>
            <p className="mt-1 truncate text-sm text-[#7a7a70]">{host}</p>
          </div>
        </div>
        <a
          href={targetUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Abrir ${title}`}
          className="shrink-0 rounded-md border border-[#d8d8cc] p-1.5 text-[#55554f] transition hover:border-[#b9b9aa] hover:bg-[#f5f5ee] hover:text-[#1f1f1f]"
        >
          <ArrowUpRight className="size-4" />
        </a>
      </div>

      <p className="mt-4 line-clamp-3 min-h-[60px] text-sm leading-5 text-[#55554f]">
        {description}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {contentType !== "tool" ? (
          <ToolTag
            label={contentTypeLabels[contentType]}
            icon={isYoutubeVideo ? <Play className="size-3" /> : null}
          />
        ) : null}
        {tool.category ? <ToolTag label={tool.category} /> : null}
        {tags.map((tag) => (
          <ToolTag key={tag} label={tag} />
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#eeeeE6] pt-3 text-xs text-[#7a7a70]">
        <span className="inline-flex items-center gap-1.5">
          {status === "favorite" ? <Star className="size-3.5" /> : null}
          {statusLabels[status]}
        </span>
        {tool.pricing ? <span>{tool.pricing}</span> : null}
      </div>

      <div className="mt-4 flex gap-2">
        <Link
          href={`/tools/${tool.id}`}
          className="inline-flex h-8 items-center justify-center rounded-md border border-[#d8d8cc] px-3 text-xs font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee]"
        >
          {isYoutubeVideo ? "Ver video" : "Analyze design"}
        </Link>
        <a
          href={targetUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center justify-center rounded-md bg-[#fff0e8] px-3 text-xs font-medium text-[#1f1f1f] transition hover:bg-[#ffe5d8]"
        >
          {isYoutubeVideo ? "Open video" : "Open site"}
        </a>
      </div>
    </article>
  );
}

function ToolTag({
  label,
  icon,
}: {
  label: string;
  icon?: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#deded2] bg-[#f1f1e8] px-2 py-0.5 text-xs text-[#55554f]">
      {icon}
      {label}
    </span>
  );
}
