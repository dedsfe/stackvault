"use client";

import { Fragment, type ReactNode } from "react";

type ProjectMarkdownPreviewProps = {
  value: string;
};

const INLINE_PATTERN =
  /(\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*]+)\*|_([^_]+)_)/g;

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;
  const pattern = new RegExp(INLINE_PATTERN);

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined || match[3] !== undefined) {
      nodes.push(
        <strong key={key++} className="font-semibold text-[#1f1f1f]">
          {match[2] ?? match[3]}
        </strong>,
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <code
          key={key++}
          className="rounded bg-[#f1f1e8] px-1.5 py-0.5 font-mono text-[0.85em] text-[#1f1f1f]"
        >
          {match[4]}
        </code>,
      );
    } else if (match[5] !== undefined && match[6] !== undefined) {
      nodes.push(
        <a
          key={key++}
          href={match[6]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#e64d19] underline underline-offset-2"
        >
          {match[5]}
        </a>,
      );
    } else if (match[7] !== undefined || match[8] !== undefined) {
      nodes.push(
        <em key={key++} className="italic">
          {match[7] ?? match[8]}
        </em>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

type Block =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "todo"; items: { checked: boolean; text: string }[] }
  | { type: "quote"; lines: string[] }
  | { type: "hr" };

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text: heading[2],
      });
      continue;
    }

    if (/^[-*]\s+\[[ xX]\]\s+/.test(trimmed)) {
      const items: { checked: boolean; text: string }[] = [];
      while (i < lines.length) {
        const m = lines[i].trim().match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
        if (!m) break;
        items.push({ checked: m[1].toLowerCase() === "x", text: m[2] });
        i += 1;
      }
      i -= 1;
      blocks.push({ type: "todo", items });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const m = lines[i].trim().match(/^[-*]\s+(.*)$/);
        if (!m || /^\[[ xX]\]/.test(m[1])) break;
        items.push(m[1]);
        i += 1;
      }
      i -= 1;
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const m = lines[i].trim().match(/^\d+\.\s+(.*)$/);
        if (!m) break;
        items.push(m[1]);
        i += 1;
      }
      i -= 1;
      blocks.push({ type: "ol", items });
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      i -= 1;
      blocks.push({ type: "quote", lines: quoteLines });
      continue;
    }

    const paragraphLines: string[] = [];
    while (i < lines.length && lines[i].trim() !== "") {
      const next = lines[i].trim();
      if (
        /^(#{1,6})\s+/.test(next) ||
        /^[-*]\s+/.test(next) ||
        /^\d+\.\s+/.test(next) ||
        /^>\s?/.test(next) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(next)
      ) {
        break;
      }
      paragraphLines.push(next);
      i += 1;
    }
    i -= 1;
    blocks.push({ type: "paragraph", lines: paragraphLines });
  }

  return blocks;
}

const HEADING_CLASSES: Record<number, string> = {
  1: "mt-6 text-2xl font-bold text-[#1f1f1f] first:mt-0",
  2: "mt-6 text-xl font-bold text-[#1f1f1f] first:mt-0",
  3: "mt-5 text-lg font-semibold text-[#1f1f1f] first:mt-0",
  4: "mt-4 text-base font-semibold text-[#1f1f1f] first:mt-0",
  5: "mt-4 text-sm font-semibold text-[#1f1f1f] first:mt-0",
  6: "mt-4 text-sm font-semibold text-[#55554f] first:mt-0",
};

export function ProjectMarkdownPreview({ value }: ProjectMarkdownPreviewProps) {
  if (!value.trim()) {
    return (
      <div className="rounded-[12px] border border-dashed border-[#d8d8cc] bg-[#fffef9] px-5 py-8 text-center text-sm text-[#9a9a8f]">
        Nada para visualizar ainda. Volte para “Escrever” e comece suas notas.
      </div>
    );
  }

  const blocks = parseBlocks(value);

  return (
    <div className="rounded-[12px] border border-[#d8d8cc] bg-white px-5 py-4 text-[15px] leading-7 text-[#1f1f1f]">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const Tag = `h${block.level}` as keyof React.JSX.IntrinsicElements;
            return (
              <Tag key={index} className={HEADING_CLASSES[block.level]}>
                {renderInline(block.text)}
              </Tag>
            );
          }
          case "hr":
            return (
              <hr key={index} className="my-5 border-t border-[#e4e4d8]" />
            );
          case "ul":
            return (
              <ul
                key={index}
                className="mt-3 list-disc space-y-1 pl-5 text-[#55554f] first:mt-0"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol
                key={index}
                className="mt-3 list-decimal space-y-1 pl-5 text-[#55554f] first:mt-0"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          case "todo":
            return (
              <ul key={index} className="mt-3 space-y-1.5 first:mt-0">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      readOnly
                      aria-label={item.text}
                      className="mt-1.5 size-3.5 shrink-0 accent-[#ff5a1f]"
                    />
                    <span
                      className={
                        item.checked
                          ? "text-[#9a9a8f] line-through"
                          : "text-[#55554f]"
                      }
                    >
                      {renderInline(item.text)}
                    </span>
                  </li>
                ))}
              </ul>
            );
          case "quote":
            return (
              <blockquote
                key={index}
                className="mt-3 border-l-2 border-[#e4c4b3] pl-4 text-[#55554f] first:mt-0"
              >
                {block.lines.map((line, lineIndex) => (
                  <p key={lineIndex}>{renderInline(line)}</p>
                ))}
              </blockquote>
            );
          case "paragraph":
          default:
            return (
              <p key={index} className="mt-3 text-[#1f1f1f] first:mt-0">
                {(block as { lines: string[] }).lines.map(
                  (line, lineIndex, all) => (
                    <Fragment key={lineIndex}>
                      {renderInline(line)}
                      {lineIndex < all.length - 1 ? <br /> : null}
                    </Fragment>
                  ),
                )}
              </p>
            );
        }
      })}
    </div>
  );
}
