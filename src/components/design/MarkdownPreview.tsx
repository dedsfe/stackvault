"use client";

type MarkdownPreviewProps = {
  value: string;
};

export function MarkdownPreview({ value }: MarkdownPreviewProps) {
  return (
    <pre className="whitespace-pre-wrap break-words rounded-[10px] border border-[#d8d8cc] bg-white p-4 text-sm leading-6 text-[#1f1f1f]">
      {value}
    </pre>
  );
}

