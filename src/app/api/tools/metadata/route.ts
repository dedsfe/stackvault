import { NextResponse } from "next/server";
import { extractUrlMetadata } from "@/lib/url-metadata";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { url?: string };
    const metadata = await extractUrlMetadata(body.url);
    return NextResponse.json({
      title: metadata.title,
      description: metadata.description,
      imageUrl: metadata.image_url,
      faviconUrl: metadata.favicon_url,
      url: metadata.url,
      canonicalUrl: metadata.canonical_url,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Nao foi possivel extrair os metadados.";

    return NextResponse.json({ error: message }, { status: 422 });
  }
}
