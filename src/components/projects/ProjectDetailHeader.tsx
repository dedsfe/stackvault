import { Pencil } from "lucide-react";
import { ProjectLinks } from "@/components/projects/ProjectLinks";
import { ProjectMetaBadges } from "@/components/projects/ProjectMetaBadges";
import type { Project } from "@/types/project";

type ProjectDetailHeaderProps = {
  project: Project;
  onEdit: () => void;
};

export function ProjectDetailHeader({
  project,
  onEdit,
}: ProjectDetailHeaderProps) {
  const name = project.name?.trim() || "Sem nome";
  const description = project.description?.trim();
  const initial = name.charAt(0).toUpperCase();

  return (
    <header>
      <div className="relative h-44 w-full overflow-hidden rounded-[12px] border border-[#d8d8cc] bg-[#f1f1e8] sm:h-56">
        {project.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.cover_image_url}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#f5f5ee_0%,#ececdf_100%)]">
            <span className="text-4xl font-semibold text-[#c4c4b4]">
              {initial}
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-start gap-4">
        {project.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.logo_url}
            alt=""
            className="size-14 shrink-0 rounded-xl border border-[#e4e4d8] object-cover shadow-sm"
          />
        ) : (
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-[#e4e4d8] bg-[#f1f1e8] text-xl font-semibold text-[#7a7a70] shadow-sm">
            {initial}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#1f1f1f] sm:text-3xl">
              {name}
            </h1>
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-[#d8d8cc] bg-white px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
            >
              <Pencil className="size-4 text-[#7a7a70]" />
              Edit Project
            </button>
          </div>
        </div>
      </div>

      {description ? (
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#55554f]">
          {description}
        </p>
      ) : null}

      <div className="mt-5">
        <ProjectMetaBadges
          type={project.type}
          status={project.status}
          stack={project.stack}
        />
      </div>

      <div className="mt-4">
        <ProjectLinks project={project} />
      </div>

      <p className="mt-5 text-xs text-[#9a9a8f]">
        {formatDate("Criado em", project.created_at)}
        {project.updated_at ? (
          <>
            <span className="mx-2" aria-hidden>
              ·
            </span>
            {formatDate("Atualizado em", project.updated_at)}
          </>
        ) : null}
      </p>
    </header>
  );
}

function formatDate(prefix: string, value: string | undefined): string {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return `${prefix} ${date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}`;
}
