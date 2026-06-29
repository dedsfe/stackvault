import { NextResponse } from "next/server";
import { extractUrlMetadata } from "@/lib/url-metadata";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { url?: string };
    const metadata = await extractUrlMetadata(body.url);
    return NextResponse.json(metadata);
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("URL")
        ? error.message
        : error instanceof Error && error.name === "AbortError"
          ? "A pagina demorou demais para responder. Tente outra URL."
          : "Nao foi possivel extrair os metadados desta URL.";

    return NextResponse.json({ error: message }, { status: 422 });
  }
}
