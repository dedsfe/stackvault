import { NextResponse } from "next/server";
import { createDesignDocument } from "@/lib/db/design-documents";
import { getToolById } from "@/lib/db/tools";
import { getYoutubeVideoId, normalizeInputUrl } from "@/lib/url-metadata";
import { fetchYoutubeTranscript } from "@/lib/youtube-transcript";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const tool = await getToolById(id);

    if (!tool) {
      return NextResponse.json({ error: "Video não encontrado." }, { status: 404 });
    }

    if (tool.content_type !== "youtube_video") {
      return NextResponse.json(
        { error: "A busca automática de script está disponível apenas para YouTube." },
        { status: 400 },
      );
    }

    const url = normalizeInputUrl(tool.canonical_url ?? tool.url);
    const videoId = url ? getYoutubeVideoId(url) : null;

    if (!videoId) {
      return NextResponse.json(
        { error: "Não foi possível identificar o ID do vídeo do YouTube." },
        { status: 400 },
      );
    }

    const transcript = await fetchYoutubeTranscript(videoId);

    return NextResponse.json({
      ...transcript,
      source_url: tool.canonical_url ?? tool.url,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: getErrorMessage(error, "Não foi possível puxar o script do vídeo."),
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const tool = await getToolById(id);

    if (!tool) {
      return NextResponse.json({ error: "Video não encontrado." }, { status: 404 });
    }

    if (tool.content_type !== "youtube_video" && tool.content_type !== "video") {
      return NextResponse.json(
        { error: "Essa tool não está marcada como vídeo." },
        { status: 400 },
      );
    }

    const body = (await request.json()) as { content?: unknown };
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (!content) {
      return NextResponse.json(
        { error: "Escreva o script antes de salvar." },
        { status: 400 },
      );
    }

    const document = await createDesignDocument({
      tool_id: tool.id,
      user_id: tool.user_id,
      title: `${tool.title ?? "Video"} script.txt`,
      content_md: content,
      source_url: tool.canonical_url ?? tool.url,
    });

    return NextResponse.json(document);
  } catch (error) {
    return NextResponse.json(
      {
        error: getErrorMessage(error, "Não foi possível salvar o script."),
      },
      { status: 500 },
    );
  }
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
