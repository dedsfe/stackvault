import type { ExtractedUrlMetadata } from "@/types/tool";

const REQUEST_TIMEOUT_MS = 7000;

export function normalizeInputUrl(rawUrl?: string): URL | null {
  if (!rawUrl?.trim()) {
    return null;
  }

  try {
    const url = new URL(
      rawUrl.trim().startsWith("http") ? rawUrl.trim() : `https://${rawUrl.trim()}`,
    );

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

export async function extractUrlMetadata(rawUrl?: string): Promise<ExtractedUrlMetadata> {
  const requestedUrl = normalizeInputUrl(rawUrl);
  if (!requestedUrl) {
    throw new Error("Cole uma URL valida para extrair os metadados.");
  }

  const youtubeVideoId = getYoutubeVideoId(requestedUrl);
  if (youtubeVideoId) {
    return extractYoutubeMetadata(requestedUrl, youtubeVideoId);
  }

  const html = await fetchHtml(requestedUrl);
  return extractMetadata(html, requestedUrl);
}

async function extractYoutubeMetadata(
  requestedUrl: URL,
  videoId: string,
): Promise<ExtractedUrlMetadata> {
  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const fallbackTitle = "YouTube video";
  let title = fallbackTitle;
  let description = "Video salvo do YouTube.";

  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`,
      {
        headers: {
          accept: "application/json",
          "user-agent":
            "Mozilla/5.0 (compatible; StackVaultMetadataBot/1.0; +https://stackvault.local)",
        },
      },
    );

    if (response.ok) {
      const payload = (await response.json()) as {
        title?: string;
        author_name?: string;
      };
      title = payload.title?.trim() || fallbackTitle;
      description = payload.author_name
        ? `Video do canal ${payload.author_name}.`
        : description;
    }
  } catch {
    // YouTube oEmbed is a best-effort enhancement; the video can still be saved.
  }

  return {
    url: requestedUrl.toString(),
    canonical_url: canonicalUrl,
    title,
    description,
    image_url: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    favicon_url: "https://www.youtube.com/s/desktop/12d6b690/img/favicon_32x32.png",
    content_type: "youtube_video",
  };
}

async function fetchHtml(url: URL): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        accept: "text/html,application/xhtml+xml",
        "user-agent":
          "Mozilla/5.0 (compatible; StackVaultMetadataBot/1.0; +https://stackvault.local)",
      },
      redirect: "follow",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status}`);
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      throw new Error("URL did not return HTML");
    }

    return response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function extractMetadata(html: string, requestedUrl: URL): ExtractedUrlMetadata {
  const canonical =
    resolveUrl(getLinkHref(html, "canonical"), requestedUrl) ?? requestedUrl.toString();
  const baseUrl = new URL(canonical);
  const originUrl = new URL(requestedUrl.origin);

  const title =
    getMetaContent(html, "property", "og:title") ??
    getMetaContent(html, "name", "twitter:title") ??
    getTitle(html) ??
    "";

  const description =
    getMetaContent(html, "property", "og:description") ??
    getMetaContent(html, "name", "twitter:description") ??
    getMetaContent(html, "name", "description") ??
    "";

  const image =
    resolveUrl(
      getMetaContent(html, "property", "og:image") ??
        getMetaContent(html, "name", "twitter:image"),
      baseUrl,
    ) ?? "";

  const favicon =
    resolveUrl(
      getLinkHref(html, "icon") ?? getLinkHref(html, "shortcut icon"),
      baseUrl,
    ) ?? new URL("/favicon.ico", originUrl).toString();

  return {
    url: requestedUrl.toString(),
    canonical_url: canonical,
    title: decodeHtml(title).trim(),
    description: decodeHtml(description).trim(),
    image_url: image,
    favicon_url: favicon,
  };
}

function getMetaContent(
  html: string,
  attrName: "name" | "property",
  attrValue: string,
): string | null {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];

  for (const tag of metas) {
    const attrs = parseAttributes(tag);
    if (attrs[attrName]?.toLowerCase() === attrValue.toLowerCase() && attrs.content) {
      return attrs.content;
    }
  }

  return null;
}

function getLinkHref(html: string, relValue: string): string | null {
  const links = html.match(/<link\b[^>]*>/gi) ?? [];

  for (const tag of links) {
    const attrs = parseAttributes(tag);
    const rel = attrs.rel?.toLowerCase();
    if (!rel || !attrs.href) {
      continue;
    }

    const relTokens = rel.split(/\s+/);
    const expectedTokens = relValue.toLowerCase().split(/\s+/);
    const matches = expectedTokens.every((token) => relTokens.includes(token));
    if (matches) {
      return attrs.href;
    }
  }

  return null;
}

function getTitle(html: string): string | null {
  const match = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  return match?.[1] ?? null;
}

function parseAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const pattern = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(tag)) !== null) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }

  return attrs;
}

function resolveUrl(rawUrl: string | null | undefined, baseUrl: URL): string | null {
  if (!rawUrl?.trim()) {
    return null;
  }

  try {
    return new URL(rawUrl.trim(), baseUrl).toString();
  } catch {
    return null;
  }
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

export function getYoutubeVideoId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "youtu.be") {
    return sanitizeYoutubeVideoId(url.pathname.slice(1).split("/")[0]);
  }

  if (!["youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) {
    return null;
  }

  if (url.pathname === "/watch") {
    return sanitizeYoutubeVideoId(url.searchParams.get("v"));
  }

  const pathParts = url.pathname.split("/").filter(Boolean);
  if (pathParts[0] === "shorts" || pathParts[0] === "embed") {
    return sanitizeYoutubeVideoId(pathParts[1]);
  }

  return null;
}

function sanitizeYoutubeVideoId(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const match = value.match(/^[a-zA-Z0-9_-]{6,20}$/);
  return match ? value : null;
}
