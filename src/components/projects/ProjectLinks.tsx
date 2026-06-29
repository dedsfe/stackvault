import { GitBranch, Globe, PenTool, Smartphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Project } from "@/types/project";

type ProjectLinksProps = {
  project: Pick<
    Project,
    "github_url" | "live_url" | "app_store_url" | "figma_url"
  >;
};

type LinkDef = {
  key: string;
  label: string;
  href: string | null | undefined;
  icon: LucideIcon;
};

export function ProjectLinks({ project }: ProjectLinksProps) {
  const links: LinkDef[] = [
    {
      key: "github",
      label: "GitHub",
      href: project.github_url,
      icon: GitBranch,
    },
    { key: "live", label: "Live", href: project.live_url, icon: Globe },
    {
      key: "app_store",
      label: "App Store",
      href: project.app_store_url,
      icon: Smartphone,
    },
    { key: "figma", label: "Figma", href: project.figma_url, icon: PenTool },
  ];

  const available = links.filter((link) => Boolean(link.href?.trim()));

  if (available.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {available.map((link) => (
        <a
          key={link.key}
          href={link.href as string}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] bg-white px-3 text-sm font-medium text-[#1f1f1f] transition hover:border-[#b9b9aa] hover:bg-[#f5f5ee]"
        >
          <link.icon className="size-4 text-[#7a7a70]" />
          {link.label}
        </a>
      ))}
    </div>
  );
}
