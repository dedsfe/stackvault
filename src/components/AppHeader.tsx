"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type HeaderAction = {
  label: string;
  onClick: () => void;
};

type AppHeaderProps = {
  /** Backward-compatible shortcut used by the tools dashboard. */
  onAddTool?: () => void;
  /** Generic primary action (e.g. "New Project"). */
  action?: HeaderAction;
};

const mobileNavLinks = [
  { href: "/dashboard", label: "Tools" },
  { href: "/projects", label: "Projects" },
];

export function AppHeader({ onAddTool, action }: AppHeaderProps) {
  const pathname = usePathname();
  const primaryAction: HeaderAction | null = action
    ? action
    : onAddTool
      ? { label: "Add Tool", onClick: onAddTool }
      : null;

  return (
    <header className="border-b border-[#d8d8cc] bg-[#f5f5ee]">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/dashboard"
            className="block shrink-0 text-base font-bold text-[#1f1f1f]"
          >
            StackVault
          </Link>

          {/* Sidebar handles navigation on lg+; show inline nav on smaller screens. */}
          <nav className="flex items-center gap-1 text-sm lg:hidden">
            {mobileNavLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                pathname?.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "rounded-md px-2.5 py-1.5 font-medium transition",
                    isActive
                      ? "bg-white text-[#1f1f1f]"
                      : "text-[#55554f] hover:bg-white/60 hover:text-[#1f1f1f]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {primaryAction ? (
          <button
            type="button"
            onClick={primaryAction.onClick}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#ff5a1f] px-3.5 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
          >
            <Plus className="size-4" />
            <span className="hidden whitespace-nowrap sm:inline">
              {primaryAction.label}
            </span>
          </button>
        ) : null}
      </div>
    </header>
  );
}
