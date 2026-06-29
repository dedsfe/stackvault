"use client";

import { useEffect, useRef } from "react";
import type { ProjectTemplate } from "@/lib/project-templates";

type ProjectSlashMenuProps = {
  items: ProjectTemplate[];
  activeIndex: number;
  onSelect: (template: ProjectTemplate) => void;
  onHover: (index: number) => void;
};

export function ProjectSlashMenu({
  items,
  activeIndex,
  onSelect,
  onHover,
}: ProjectSlashMenuProps) {
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (items.length === 0) {
    return (
      <div className="absolute left-4 top-3 z-30 w-[min(18rem,calc(100vw-2.5rem))] rounded-[10px] border border-[#d8d8cc] bg-white p-3 text-sm text-[#7a7a70] shadow-[0_12px_32px_rgba(31,31,31,0.12)]">
        Nenhum bloco encontrado.
      </div>
    );
  }

  return (
    <div
      role="listbox"
      aria-label="Inserir bloco"
      className="absolute left-4 top-3 z-30 max-h-72 w-[min(18rem,calc(100vw-2.5rem))] overflow-y-auto rounded-[10px] border border-[#d8d8cc] bg-white p-1.5 shadow-[0_12px_32px_rgba(31,31,31,0.12)]"
    >
      {items.map((item, index) => {
        const isActive = index === activeIndex;
        return (
          <button
            key={item.id}
            ref={isActive ? activeRef : undefined}
            type="button"
            role="option"
            aria-selected={isActive}
            onMouseDown={(event) => {
              event.preventDefault();
              onSelect(item);
            }}
            onMouseEnter={() => onHover(index)}
            className={`block w-full rounded-md px-3 py-2 text-left transition ${
              isActive ? "bg-[#fff0e8]" : "hover:bg-[#f5f5ee]"
            }`}
          >
            <span className="block text-sm font-medium text-[#1f1f1f]">
              {item.label}
            </span>
            <span className="mt-0.5 block text-xs leading-4 text-[#7a7a70]">
              {item.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
