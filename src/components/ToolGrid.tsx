import { Plus } from "lucide-react";
import type { Tool } from "@/lib/types";
import { ToolCard } from "@/components/ToolCard";

type ToolGridProps = {
  tools: Tool[];
  onAddTool: () => void;
};

export function ToolGrid({ tools, onAddTool }: ToolGridProps) {
  if (tools.length === 0) {
    return (
      <section className="flex min-h-[320px] items-center justify-center rounded-[10px] border border-dashed border-[#d8d8cc] bg-white p-8 text-center">
        <div className="max-w-md">
          <h2 className="text-xl font-semibold text-[#1f1f1f]">
            Nenhuma ferramenta salva ainda.
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#55554f]">
            Cole um link para comecar sua biblioteca pessoal.
          </p>
          <button
            type="button"
            onClick={onAddTool}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
          >
            <Plus className="size-4" />
            Adicionar primeira ferramenta
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tools.map((tool) => (
        <ToolCard key={tool.id} tool={tool} />
      ))}
    </section>
  );
}
