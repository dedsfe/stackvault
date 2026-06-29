"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Sidebar } from "@/components/Sidebar";
import { NewProjectModal } from "@/components/projects/NewProjectModal";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { createProject, getProjects } from "@/lib/db/projects";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Project, ProjectInsert } from "@/types/project";

export function ProjectsShell() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
      if (!isSupabaseConfigured) {
        setIsLoading(false);
        setError(
          "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY para carregar os projetos.",
        );
        return;
      }

      try {
        setError(null);
        const loaded = await getProjects();
        if (isMounted) {
          setProjects(loaded);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Nao foi possivel carregar os projetos.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreateProject = async (input: ProjectInsert) => {
    const created = await createProject(input);
    setProjects((current) => [created, ...current]);
  };

  return (
    <div className="flex min-h-screen bg-[#f5f5ee] text-[#1f1f1f]">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          action={{ label: "New Project", onClick: () => setIsModalOpen(true) }}
        />

        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <section className="rounded-[12px] border border-[#d8d8cc] bg-white px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
                Personal projects
              </p>
              <h1 className="mt-3 text-[28px] font-bold tracking-tight text-[#1f1f1f] sm:text-[34px]">
                Projects
              </h1>
              <p className="mt-3 text-base leading-7 text-[#55554f]">
                Apps, sites, tools and experiments you are building or studying.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
            >
              <Plus className="size-4" />
              New Project
            </button>
          </div>
        </section>

        <section className="mt-6">
          {isLoading ? (
            <LoadingProjectsState />
          ) : error ? (
            <StatusPanel tone="error" message={error} />
          ) : projects.length === 0 ? (
            <EmptyState onCreate={() => setIsModalOpen(true)} />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </section>
        </main>
      </div>

      <NewProjectModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreateProject={handleCreateProject}
      />
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <section className="flex min-h-[320px] items-center justify-center rounded-[10px] border border-dashed border-[#d8d8cc] bg-white p-8 text-center">
      <div className="max-w-md">
        <h2 className="text-xl font-semibold text-[#1f1f1f]">
          Nenhum projeto ainda.
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#55554f]">
          Crie seu primeiro projeto para guardar decisões, aprendizados,
          onboarding, do&rsquo;s e don&rsquo;ts.
        </p>
        <button
          type="button"
          onClick={onCreate}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-[#ff5a1f] px-4 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
        >
          <Plus className="size-4" />
          Create first project
        </button>
      </div>
    </section>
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

function LoadingProjectsState() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-[10px] border border-[#d8d8cc] bg-white"
        >
          <div className="h-32 w-full bg-[#eeeee6]" />
          <div className="p-[18px]">
            <div className="h-4 w-32 rounded bg-[#eeeee6]" />
            <div className="mt-4 h-3 w-full rounded bg-[#eeeee6]" />
            <div className="mt-2 h-3 w-2/3 rounded bg-[#eeeee6]" />
            <div className="mt-5 flex gap-2">
              <div className="h-5 w-16 rounded-full bg-[#eeeee6]" />
              <div className="h-5 w-20 rounded-full bg-[#eeeee6]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
