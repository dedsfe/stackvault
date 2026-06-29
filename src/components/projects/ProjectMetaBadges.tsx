import {
  projectStatusLabel,
  projectTypeLabel,
  type ProjectStatus,
  type ProjectType,
} from "@/types/project";

type ProjectMetaBadgesProps = {
  type: ProjectType | null | undefined;
  status: ProjectStatus | null | undefined;
  stack: string[] | null | undefined;
};

export function ProjectMetaBadges({
  type,
  status,
  stack,
}: ProjectMetaBadgesProps) {
  const techs = (stack ?? []).filter(Boolean);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>
        <span className="text-[#7a7a70]">Type</span>
        <span className="font-medium text-[#1f1f1f]">
          {projectTypeLabel(type)}
        </span>
      </Badge>
      <Badge>
        <span className="text-[#7a7a70]">Status</span>
        <span className="font-medium text-[#1f1f1f]">
          {projectStatusLabel(status)}
        </span>
      </Badge>
      {techs.map((tech) => (
        <span
          key={tech}
          className="inline-flex items-center rounded-full border border-[#deded2] bg-[#f1f1e8] px-2.5 py-1 text-xs text-[#55554f]"
        >
          {tech}
        </span>
      ))}
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#deded2] bg-white px-2.5 py-1 text-xs">
      {children}
    </span>
  );
}
