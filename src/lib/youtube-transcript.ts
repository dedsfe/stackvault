const YOUTUBE_WATCH_URL = "https://www.youtube.com/watch";

type CaptionTrack = {
  baseUrl?: string;
  languageCode?: string;
  name?: {
    simpleText?: string;
    runs?: Array<{ text?: string }>;
  };
  kind?: string;
};

type YoutubePlayerResponse = {
  captions?: {
    playerCaptionsTracklistRenderer?: {
      captionTracks?: CaptionTrack[];
    };
  };
};

type TimedTextEvent = {
  segs?: Array<{
    utf8?: string;
  }>;
};

type TimedTextResponse = {
  events?: TimedTextEvent[];
};

export type YoutubeTranscript = {
  content: string;
  language: string;
  trackName: string;
};

export async function fetchYoutubeTranscript(
  videoId: string,
): Promise<YoutubeTranscript> {
  const watchHtml = await fetchYoutubeWatchHtml(videoId);
  const youtubeiTranscript = await fetchYoutubeiTranscript(watchHtml);
  if (youtubeiTranscript?.content.trim()) {
    return youtubeiTranscript;
  }

  const playerResponse = extractPlayerResponse(watchHtml);
  const tracks =
    playerResponse.captions?.playerCaptionsTracklistRenderer?.captionTracks ??
    [];

  if (tracks.length === 0) {
    throw new Error("Este vídeo não tem legenda/transcrição pública disponível.");
  }

  const track = selectCaptionTrack(tracks);
  if (!track.baseUrl) {
    throw new Error("A legenda pública deste vídeo não possui URL de download.");
  }

  const content = await fetchCaptionTrack(track.baseUrl);
  if (!content.trim()) {
    throw new Error("A legenda pública deste vídeo veio vazia.");
  }

  return {
    content,
    language: track.languageCode ?? "unknown",
    trackName: getTrackName(track),
  };
}

async function fetchYoutubeiTranscript(
  html: string,
): Promise<YoutubeTranscript | null> {
  const apiKey = matchHtmlValue(html, /"INNERTUBE_API_KEY":"([^"]+)"/);
  const clientVersion = matchHtmlValue(
    html,
    /"INNERTUBE_CLIENT_VERSION":"([^"]+)"/,
  );
  const visitorData =
    matchHtmlValue(html, /"VISITOR_DATA":"([^"]+)"/) ??
    matchHtmlValue(html, /"visitorData":"([^"]+)"/);
  const transcriptParams = matchHtmlValue(
    html,
    /"getTranscriptEndpoint":\{"params":"([^"]+)"/,
  );

  if (!apiKey || !clientVersion || !transcriptParams) {
    return null;
  }

  try {
    const response = await fetch(
      `https://www.youtube.com/youtubei/v1/get_transcript?prettyPrint=false&key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "user-agent":
            "Mozilla/5.0 (compatible; StackVaultTranscriptBot/1.0; +https://stackvault.local)",
          "x-youtube-client-name": "1",
          "x-youtube-client-version": clientVersion,
          ...(visitorData ? { "x-goog-visitor-id": visitorData } : {}),
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: "WEB",
              clientVersion,
              hl: "pt-BR",
              gl: "BR",
              ...(visitorData ? { visitorData } : {}),
            },
          },
          params: transcriptParams,
        }),
      },
    );

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as unknown;
    const lines = collectTranscriptCueText(payload);
    if (lines.length === 0) {
      return null;
    }

    return {
      content: lines.join("\n"),
      language: "youtubei",
      trackName: "YouTube transcript",
    };
  } catch {
    return null;
  }
}

async function fetchYoutubeWatchHtml(videoId: string): Promise<string> {
  const url = new URL(YOUTUBE_WATCH_URL);
  url.searchParams.set("v", videoId);
  url.searchParams.set("hl", "pt-BR");

  const response = await fetch(url.toString(), {
    headers: {
      accept: "text/html,application/xhtml+xml",
      "accept-language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
      "user-agent":
        "Mozilla/5.0 (compatible; StackVaultTranscriptBot/1.0; +https://stackvault.local)",
    },
  });

  if (!response.ok) {
    throw new Error(`Não foi possível abrir o YouTube (${response.status}).`);
  }

  return response.text();
}

function extractPlayerResponse(html: string): YoutubePlayerResponse {
  const marker = "ytInitialPlayerResponse";
  const markerIndex = html.indexOf(marker);
  if (markerIndex === -1) {
    throw new Error("Não foi possível encontrar os dados de legenda do YouTube.");
  }

  const assignmentIndex = html.indexOf("=", markerIndex);
  if (assignmentIndex === -1) {
    throw new Error("Não foi possível ler os dados de legenda do YouTube.");
  }

  const jsonStart = html.indexOf("{", assignmentIndex);
  if (jsonStart === -1) {
    throw new Error("Não foi possível ler os dados de legenda do YouTube.");
  }

  const jsonText = readJsonObject(html, jsonStart);
  return JSON.parse(jsonText) as YoutubePlayerResponse;
}

function matchHtmlValue(html: string, pattern: RegExp): string | null {
  return pattern.exec(html)?.[1] ?? null;
}

function collectTranscriptCueText(value: unknown): string[] {
  const lines: string[] = [];

  function visit(node: unknown): void {
    if (!node || typeof node !== "object") {
      return;
    }

    if (Array.isArray(node)) {
      for (const item of node) {
        visit(item);
      }
      return;
    }

    const record = node as Record<string, unknown>;
    const cue = record.transcriptCueRenderer;
    if (cue && typeof cue === "object") {
      const cueRecord = cue as Record<string, unknown>;
      const text = rendererText(cueRecord.cue);
      if (text) {
        lines.push(text);
      }
    }

    for (const child of Object.values(record)) {
      visit(child);
    }
  }

  visit(value);

  return lines;
}

function rendererText(value: unknown): string | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  if (typeof record.simpleText === "string") {
    return record.simpleText.trim();
  }

  if (Array.isArray(record.runs)) {
    const text = record.runs
      .map((run) =>
        run && typeof run === "object" && "text" in run
          ? (run as { text?: unknown }).text
          : "",
      )
      .filter((text): text is string => typeof text === "string")
      .join("")
      .trim();

    return text || null;
  }

  return null;
}

function readJsonObject(source: string, startIndex: number): string {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = startIndex; index < source.length; index += 1) {
    const char = source[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return source.slice(startIndex, index + 1);
      }
    }
  }

  throw new Error("Não foi possível completar a leitura dos dados do YouTube.");
}

function selectCaptionTrack(tracks: CaptionTrack[]): CaptionTrack {
  return (
    tracks.find((track) => track.languageCode?.toLowerCase().startsWith("pt")) ??
    tracks.find((track) => track.languageCode?.toLowerCase().startsWith("en")) ??
    tracks.find((track) => track.kind !== "asr") ??
    tracks[0]
  );
}

async function fetchCaptionTrack(baseUrl: string): Promise<string> {
  const formats = ["json3", "srv3", "vtt", null] as const;
  let lastStatus: number | null = null;

  for (const format of formats) {
    const url = new URL(baseUrl);
    if (format) {
      url.searchParams.set("fmt", format);
    }

    const response = await fetch(url.toString(), {
      headers: {
        accept: "application/json,text/xml,text/vtt,text/plain",
        "user-agent":
          "Mozilla/5.0 (compatible; StackVaultTranscriptBot/1.0; +https://stackvault.local)",
      },
    });

    lastStatus = response.status;
    if (!response.ok) {
      continue;
    }

    const contentType = response.headers.get("content-type") ?? "";
    const body = await response.text();
    let parsed = "";
    try {
      parsed = parseTimedTextBody(body, contentType);
    } catch {
      continue;
    }

    if (parsed.trim()) {
      return parsed;
    }
  }

  throw new Error(
    lastStatus
      ? "Não consegui puxar uma legenda utilizável. O vídeo pode não ter captions públicas ou o YouTube pode ter bloqueado o acesso automático."
      : "Não foi possível baixar a legenda.",
  );
}

function parseTimedTextBody(body: string, contentType: string): string {
  const trimmed = body.trim();

  if (!trimmed) {
    return "";
  }

  if (contentType.includes("json") || trimmed.startsWith("{")) {
    return parseJsonTimedText(trimmed);
  }

  if (trimmed.startsWith("WEBVTT")) {
    return parseVttTimedText(trimmed);
  }

  return parseXmlTimedText(trimmed);
}

function parseJsonTimedText(body: string): string {
  const payload = JSON.parse(body) as TimedTextResponse;
  const lines =
    payload.events
      ?.map((event) =>
        event.segs
          ?.map((segment) => segment.utf8 ?? "")
          .join("")
          .replace(/\s+/g, " ")
          .trim(),
      )
      .filter(Boolean) ?? [];

  return lines.join("\n");
}

function parseXmlTimedText(body: string): string {
  const matches = body.match(/<text\b[^>]*>([\s\S]*?)<\/text>/g) ?? [];
  return matches
    .map((match) =>
      decodeHtml(match.replace(/<text\b[^>]*>|<\/text>/g, ""))
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean)
    .join("\n");
}

function parseVttTimedText(body: string): string {
  return body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line || line === "WEBVTT" || line.startsWith("Kind:")) {
        return false;
      }

      return !line.includes("-->") && !/^\d+$/.test(line);
    })
    .map(decodeHtml)
    .join("\n");
}

function getTrackName(track: CaptionTrack): string {
  if (track.name?.simpleText) {
    return track.name.simpleText;
  }

  const runs = track.name?.runs?.map((run) => run.text).filter(Boolean);
  if (runs?.length) {
    return runs.join("");
  }

  return track.languageCode ?? "Legenda";
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code)),
    );
}
