"use client";

import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { Link2, Plus } from "lucide-react";
import { AddToolModal } from "@/components/AddToolModal";
import { AppHeader } from "@/components/AppHeader";
import { CategoryFilter } from "@/components/CategoryFilter";
import { SearchBar } from "@/components/SearchBar";
import { Sidebar } from "@/components/Sidebar";
import { ToolGrid } from "@/components/ToolGrid";
import { type CategoryOption } from "@/lib/categories";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createTool, getTools } from "@/lib/tools";
import type { ExtractedUrlMetadata, Tool, ToolInsert } from "@/lib/types";

export function DashboardShell() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryOption>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInitialUrl, setModalInitialUrl] = useState("");
  const [modalInitialMetadata, setModalInitialMetadata] =
    useState<ExtractedUrlMetadata | null>(null);
  const [modalSession, setModalSession] = useState(0);
  const [quickUrl, setQuickUrl] = useState("");
  const [isQuickExtracting, setIsQuickExtracting] = useState(false);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadTools() {
      if (!isSupabaseConfigured) {
        setIsLoading(false);
        setError(
          "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY para carregar os cards reais.",
        );
        return;
      }

      try {
        setError(null);
        const loadedTools = await getTools();
        if (isMounted) {
          setTools(loadedTools);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Nao foi possivel carregar as ferramentas.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadTools();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tools.filter((tool) => {
      const matchesCategory = category === "All" || tool.category === category;
      const matchesSearch =
        query.length === 0 ||
        [
          tool.title,
          tool.description,
          tool.category,
          tool.status,
          tool.pricing,
          ...(tool.tags ?? []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [category, search, tools]);

  const openAddModal = (
    url = "",
    metadata: ExtractedUrlMetadata | null = null,
  ) => {
    setModalInitialUrl(url);
    setModalInitialMetadata(metadata);
    setModalSession((current) => current + 1);
    setIsModalOpen(true);
  };

  const handleQuickAdd = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!quickUrl.trim()) {
      setQuickError("Cole uma URL antes de adicionar.");
      return;
    }

    try {
      setQuickError(null);
      setIsQuickExtracting(true);
      const response = await fetch("/api/extract-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: quickUrl }),
      });
      const payload = (await response.json()) as
        | ExtractedUrlMetadata
        | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Nao foi possivel extrair os metadados.",
        );
      }

      const metadata = payload as ExtractedUrlMetadata;
      openAddModal(metadata.url, metadata);
    } catch (caughtError) {
      setQuickError(
        caughtError instanceof Error
          ? caughtError.message
          : "Nao foi possivel extrair os metadados.",
      );
      openAddModal(quickUrl.trim(), null);
    } finally {
      setIsQuickExtracting(false);
    }
  };

  const handleCreateTool = async (tool: ToolInsert) => {
    const createdTool = await createTool(tool);

    setTools((currentTools) => [createdTool, ...currentTools]);
    setQuickUrl("");
  };

  return (
    <div className="flex min-h-screen bg-[#f5f5ee] text-[#1f1f1f]">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <AppHeader onAddTool={() => openAddModal()} />

        <main className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 sm:py-8">
          <section className="rounded-[12px] border border-[#d8d8cc] bg-white px-5 py-6 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
                Personal tool library
              </p>
              <h1 className="mt-3 text-[28px] font-bold tracking-tight text-[#1f1f1f] sm:text-[36px]">
                Sua biblioteca pessoal de ferramentas.
              </h1>
              <p className="mt-3 text-base leading-7 text-[#55554f]">
                Salve sites, softwares, referencias e produtos uteis para
                consultar depois.
              </p>
            </div>

            <form onSubmit={handleQuickAdd} className="mt-6">
              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="relative block flex-1">
                  <span className="sr-only">Cole o link de uma ferramenta</span>
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7a7a70]" />
                  <input
                    value={quickUrl}
                    onChange={(event) => {
                      setQuickUrl(event.target.value);
                      setQuickError(null);
                    }}
                    placeholder="Cole o link de uma ferramenta..."
                    className="h-11 w-full rounded-md border border-[#d8d8cc] bg-white pl-10 pr-3 text-sm text-[#1f1f1f] outline-none transition placeholder:text-[#7a7a70] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={!quickUrl.trim() || isQuickExtracting}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus className="size-4" />
                  {isQuickExtracting ? "Extraindo..." : "Adicionar"}
                </button>
              </div>
              {quickError ? (
                <p className="mt-2 text-sm text-[#b42318]">{quickError}</p>
              ) : null}
            </form>
          </section>

          <section className="mt-6 rounded-[12px] border border-[#d8d8cc] bg-white px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="w-full md:max-w-sm">
                <SearchBar value={search} onChange={setSearch} />
              </div>
              <CategoryFilter value={category} onChange={setCategory} />
            </div>

            <div className="mt-5">
              {isLoading ? (
                <LoadingToolsState />
              ) : error ? (
                <StatusPanel tone="error" message={error} />
              ) : (
                <ToolGrid
                  tools={filteredTools}
                  onAddTool={() => openAddModal()}
                />
              )}
            </div>
          </section>
        </main>
      </div>

      <AddToolModal
        key={modalSession}
        open={isModalOpen}
        initialUrl={modalInitialUrl}
        initialMetadata={modalInitialMetadata}
        onClose={() => setIsModalOpen(false)}
        onCreateTool={handleCreateTool}
      />
    </div>
  );
}

type StatusPanelProps = {
  message: string;
  tone?: "default" | "error";
};

function StatusPanel({ message, tone = "default" }: StatusPanelProps) {
  return (
    <div
      className={`rounded-[10px] border px-4 py-3 text-sm ${
        tone === "error"
          ? "border-[#e5b5b0] bg-white text-[#b42318]"
          : "border-[#d8d8cc] bg-white text-[#55554f]"
      }`}
    >
      {message}
    </div>
  );
}

function LoadingToolsState() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="rounded-[10px] border border-[#d8d8cc] bg-white p-[18px]"
        >
          <div className="h-4 w-32 rounded bg-[#eeeee6]" />
          <div className="mt-4 h-3 w-full rounded bg-[#eeeee6]" />
          <div className="mt-2 h-3 w-2/3 rounded bg-[#eeeee6]" />
          <div className="mt-5 flex gap-2">
            <div className="h-5 w-16 rounded-full bg-[#eeeee6]" />
            <div className="h-5 w-20 rounded-full bg-[#eeeee6]" />
          </div>
        </div>
      ))}
    </div>
  );
}
