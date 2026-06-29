"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Plus, FileText, File as FileIcon, Trash2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Sidebar } from "@/components/Sidebar";
import { ProjectDetailHeader } from "@/components/projects/ProjectDetailHeader";
import { ProjectMarkdownEditor } from "@/components/projects/ProjectMarkdownEditor";
import { EditProjectModal } from "@/components/projects/EditProjectModal";
import { getProjectById, updateProject } from "@/lib/db/projects";
import { getProjectNotes, createProjectNote, updateProjectNote, deleteProjectNote } from "@/lib/db/project-notes";
import { isSupabaseConfigured } from "@/lib/supabase";
import { projectSlug, type Project, type ProjectUpdate } from "@/types/project";
import type { ProjectNote } from "@/types/project-note";

type ProjectDetailViewProps = {
  id: string;
};

export function ProjectDetailView({ id }: ProjectDetailViewProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [notes, setNotes] = useState<ProjectNote[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProjectAndNotes() {
      if (!isSupabaseConfigured) {
        setIsLoading(false);
        setError("Supabase não está configurado.");
        return;
      }

      try {
        setError(null);
        const [loadedProject, loadedNotes] = await Promise.all([
          getProjectById(id),
          getProjectNotes(id)
        ]);
        if (isMounted) {
          setProject(loadedProject);
          setNotes(loadedNotes);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Nao foi possivel carregar o projeto.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProjectAndNotes();

    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (!showSaved) {
      return;
    }
    const timeout = window.setTimeout(() => setShowSaved(false), 2500);
    return () => window.clearTimeout(timeout);
  }, [showSaved]);

  const handleSaveProject = async (update: ProjectUpdate) => {
    if (!project) return;
    const updated = await updateProject(project.id, update);
    setProject(updated);
    setShowSaved(true);
  };

  const handleSaveMainContent = async (data: { content_md: string; content_json: any }) => {
    if (!project) return;
    try {
      const updated = await updateProject(project.id, {
        content_md: data.content_md,
        content_json: data.content_json,
      });
      setProject(updated);
      setShowSaved(true);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar.");
    }
  };

  const handleCreateNote = async () => {
    if (!project) return;
    try {
      const newNote = await createProjectNote({
        project_id: project.id,
        title: `Nova Nota ${notes.length + 1}`
      });
      setNotes([newNote, ...notes]);
      setActiveNoteId(newNote.id);
    } catch (err) {
      console.error(err);
      alert("Erro ao criar nota.");
    }
  };

  const handleDeleteNote = async (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation();
    if (!confirm("Tem certeza que deseja apagar esta nota?")) return;
    try {
      await deleteProjectNote(noteId);
      setNotes(notes.filter(n => n.id !== noteId));
    } catch (err) {
      console.error(err);
      alert("Erro ao apagar nota.");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f5f5ee] text-[#1f1f1f]">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />

        <main className="mx-auto w-full max-w-[840px] flex-1 px-4 py-6 sm:px-6 sm:py-10">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-[#55554f] transition hover:text-[#1f1f1f]"
          >
            <ArrowLeft className="size-4" />
            Projects
          </Link>

          <div className="mt-6">
            {isLoading ? (
              <Panel>Carregando projeto...</Panel>
            ) : error ? (
              <Panel tone="error">{error}</Panel>
            ) : !project ? (
              <Panel tone="error">
                Projeto não encontrado.{" "}
                <Link href="/projects" className="underline">
                  Voltar para Projects
                </Link>
                .
              </Panel>
            ) : (
              <>
                {!activeNoteId ? (
                  <>
                    <ProjectDetailHeader
                      project={project}
                      onEdit={() => setIsEditOpen(true)}
                    />
                    
                    <div className="mt-12">
                      <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-xl font-semibold text-[#1f1f1f]">Anotações</h2>
                        <button
                          onClick={handleCreateNote}
                          className="inline-flex h-9 items-center gap-2 rounded-md bg-[#ff5a1f] px-3.5 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
                        >
                          <Plus className="size-4" />
                          Nova Nota
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                        <button
                          type="button"
                          onClick={() => setActiveNoteId("main")}
                          className="group relative flex flex-col items-start gap-3 rounded-[12px] border border-[#d8d8cc] bg-white p-5 text-left transition hover:border-[#ffcab3] hover:shadow-[0_4px_12px_rgba(31,31,31,0.06)]"
                        >
                          <div className="flex size-10 items-center justify-center rounded-lg bg-[#fff0e8] text-[#ff5a1f]">
                            <FileIcon className="size-5" />
                          </div>
                          <div className="w-full">
                            <h3 className="text-base font-semibold text-[#1f1f1f] group-hover:text-[#ff5a1f] transition-colors">Visão Geral</h3>
                            <p className="mt-1 text-sm text-[#7a7a70] line-clamp-2">Documento principal do projeto</p>
                          </div>
                        </button>

                        {notes.map((note) => (
                          <button
                            key={note.id}
                            type="button"
                            onClick={() => setActiveNoteId(note.id)}
                            className="group relative flex flex-col items-start gap-3 rounded-[12px] border border-[#d8d8cc] bg-white p-5 text-left transition hover:border-[#ffcab3] hover:shadow-[0_4px_12px_rgba(31,31,31,0.06)]"
                          >
                            <div className="flex w-full items-start justify-between">
                              <div className="flex size-10 items-center justify-center rounded-lg bg-[#f5f5ee] text-[#55554f]">
                                <FileText className="size-5" />
                              </div>
                              <button
                                onClick={(e) => handleDeleteNote(e, note.id)}
                                className="opacity-0 transition-opacity group-hover:opacity-100 p-1 text-[#b42318] hover:bg-[#f1f1e8] rounded"
                                title="Apagar nota"
                              >
                                <Trash2 className="size-4" />
                              </button>
                            </div>
                            <div className="w-full">
                              <h3 className="text-base font-semibold text-[#1f1f1f] group-hover:text-[#ff5a1f] transition-colors">{note.title || "Sem título"}</h3>
                              <p className="mt-1 text-sm text-[#7a7a70]">
                                {new Date(note.updated_at).toLocaleDateString()}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <button 
                      onClick={() => setActiveNoteId(null)}
                      className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#55554f] transition hover:text-[#1f1f1f]"
                    >
                      <ArrowLeft className="size-4" />
                      Voltar para Anotações
                    </button>
                    
                    {activeNoteId !== "main" && (
                      <div className="mb-4">
                        <input 
                          type="text" 
                          value={notes.find(n => n.id === activeNoteId)?.title || ""}
                          onChange={async (e) => {
                            const newTitle = e.target.value;
                            setNotes(notes.map(n => n.id === activeNoteId ? { ...n, title: newTitle } : n));
                            await updateProjectNote(activeNoteId, { title: newTitle });
                          }}
                          className="w-full bg-transparent text-3xl font-bold text-[#1f1f1f] placeholder-[#9a9a8f] outline-none"
                          placeholder="Título da nota"
                        />
                      </div>
                    )}

                    <ProjectMarkdownEditor
                      key={activeNoteId}
                      projectId={activeNoteId === "main" ? project.id : activeNoteId}
                      initialContent={
                        activeNoteId === "main" 
                          ? (project.content_md ?? "") 
                          : (notes.find(n => n.id === activeNoteId)?.content_md ?? "")
                      }
                      initialJson={
                        activeNoteId === "main" 
                          ? project.content_json
                          : notes.find(n => n.id === activeNoteId)?.content_json
                      }
                      fileBaseName={
                        activeNoteId === "main" 
                          ? (project.slug?.trim() || projectSlug(project.name) || "project")
                          : (notes.find(n => n.id === activeNoteId)?.title || "nota")
                      }
                      onSave={async (data) => {
                        if (activeNoteId === "main") {
                          const updated = await updateProject(project.id, { 
                            content_md: data.content_md,
                            content_json: data.content_json
                          });
                          setProject(updated);
                        } else {
                          try {
                            const updated = await updateProjectNote(activeNoteId, { 
                              content_md: data.content_md,
                              content_json: data.content_json
                            });
                            setNotes(notes.map(n => n.id === activeNoteId ? updated : n));
                          } catch (err) {
                            console.error(err);
                            alert("Erro ao salvar nota.");
                          }
                        }
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {project ? (
        <EditProjectModal
          key={project.updated_at ?? project.id}
          open={isEditOpen}
          project={project}
          onClose={() => setIsEditOpen(false)}
          onSave={handleSaveProject}
        />
      ) : null}

      {showSaved ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#d8d8cc] bg-white px-4 py-2 text-sm font-medium text-[#1f1f1f] shadow-[0_8px_24px_rgba(31,31,31,0.12)]">
            <Check className="size-4 text-[#ff5a1f]" />
            Alterações salvas
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Panel({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "error";
}) {
  return (
    <div
      className={`rounded-[10px] border px-4 py-3 text-sm ${
        tone === "error"
          ? "border-[#e5b5b0] bg-white text-[#b42318]"
          : "border-[#d8d8cc] bg-white text-[#55554f]"
      }`}
    >
      {children}
    </div>
  );
}
