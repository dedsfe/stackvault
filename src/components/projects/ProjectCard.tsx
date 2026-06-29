import Link from "next/link";
import {
  projectStatusLabel,
  projectTypeLabel,
  type Project,
} from "@/types/project";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const name = project.name?.trim() || "Sem nome";
  const description = project.description?.trim();
  const stack = (project.stack ?? []).filter(Boolean);
  const initial = name.charAt(0).toUpperCase();

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group flex flex-col overflow-hidden rounded-[10px] border border-[#d8d8cc] bg-white transition duration-150 hover:border-[#b9b9aa] hover:bg-[#fffef9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcab3]"
    >
      <div className="relative h-32 w-full overflow-hidden border-b border-[#eeeee6] bg-[#f1f1e8]">
        {project.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.cover_image_url}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#f5f5ee_0%,#ececdf_100%)]">
            <span className="text-2xl font-semibold text-[#c4c4b4]">
              {initial}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-[18px]">
        <div className="flex items-center gap-2.5">
          {project.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.logo_url}
              alt=""
              className="size-7 shrink-0 rounded-md border border-[#e4e4d8] object-cover"
            />
          ) : (
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-[#e4e4d8] bg-[#f1f1e8] text-xs font-semibold text-[#7a7a70]">
              {initial}
            </span>
          )}
          <h3 className="truncate text-base font-semibold text-[#1f1f1f] transition group-hover:text-[#e64d19]">
            {name}
          </h3>
        </div>

        <p className="mt-2 line-clamp-2 min-h-[40px] text-sm leading-5 text-[#55554f]">
          {description || "Sem descricao."}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-[#7a7a70]">
          <span>{projectTypeLabel(project.type)}</span>
          <span aria-hidden>·</span>
          <span>{projectStatusLabel(project.status)}</span>
        </div>

        {stack.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[#deded2] bg-[#f1f1e8] px-2 py-0.5 text-xs text-[#55554f]"
              >
                {tech}
              </span>
            ))}
            {stack.length > 4 ? (
              <span className="rounded-full px-1 py-0.5 text-xs text-[#7a7a70]">
                +{stack.length - 4}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto pt-4 text-xs text-[#9a9a8f]">
          {formatUpdatedAt(project.updated_at)}
        </div>
      </div>
    </Link>
  );
}

function formatUpdatedAt(value: string | undefined): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return `Atualizado em ${date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}`;
}
