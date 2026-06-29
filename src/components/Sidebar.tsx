"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar as CalendarIcon,
  FolderKanban,
  GripVertical,
  LibraryBig,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SIDEBAR_MIN_WIDTH = 220;
const SIDEBAR_MAX_WIDTH = 360;
const SIDEBAR_DEFAULT_WIDTH = 272;
const SIDEBAR_COLLAPSED_WIDTH = 72;

const navItems = [
  { label: "Biblioteca pessoal", href: "/dashboard", icon: LibraryBig },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Calendário", href: "/calendar", icon: CalendarIcon },
];

function clampSidebarWidth(width: number) {
  return Math.min(
    SIDEBAR_MAX_WIDTH,
    Math.max(SIDEBAR_MIN_WIDTH, Math.round(width)),
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(true);
  const [width, setWidth] = useState(SIDEBAR_DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    if (!isResizing) {
      return;
    }

    const handlePointerMove = (event: globalThis.PointerEvent) => {
      setWidth(clampSidebarWidth(event.clientX));
    };

    const stopResizing = () => {
      setIsResizing(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopResizing, { once: true });
    window.addEventListener("pointercancel", stopResizing, { once: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopResizing);
      window.removeEventListener("pointercancel", stopResizing);
    };
  }, [isResizing]);

  const startResize = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!isOpen) {
        setIsOpen(true);
      }

      event.preventDefault();
      setIsResizing(true);
    },
    [isOpen],
  );

  const toggleSidebar = () => {
    setIsOpen((current) => !current);
  };

  const sidebarWidth = isOpen ? width : SIDEBAR_COLLAPSED_WIDTH;

  return (
    <>
      <div
        className={cn(
          "hidden shrink-0 transition-[width] duration-200 ease-out lg:block",
          isResizing && "transition-none",
        )}
        style={{ width: sidebarWidth }}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden h-screen shrink-0 border-r border-[#d8d8cc] bg-[#fbfbf5] transition-[width] duration-200 ease-out lg:flex",
          isResizing && "select-none transition-none",
        )}
        style={{ width: sidebarWidth }}
        aria-label="Navegacao lateral"
      >
      <div className="flex min-w-0 flex-1 flex-col px-3 py-4">
        <div
          className={cn(
            "flex h-11 items-center gap-3",
            !isOpen && "justify-center",
          )}
        >
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-md bg-[#ff5a1f] text-white shadow-sm",
              !isOpen && "hidden",
            )}
          >
            <Sparkles className="size-5" />
          </div>
          <div
            className={cn(
              "min-w-0 overflow-hidden transition-opacity",
              isOpen ? "opacity-100" : "pointer-events-none w-0 opacity-0",
            )}
          >
            <p className="truncate text-sm font-bold text-[#1f1f1f]">
              StackVault
            </p>
            <p className="truncate text-xs text-[#7a7a70]">
              Curadoria de ferramentas
            </p>
          </div>
          <button
            type="button"
            onClick={toggleSidebar}
            className={cn(
              "inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-[#d8d8cc] bg-white text-[#55554f] transition hover:bg-[#f5f5ee] hover:text-[#1f1f1f] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]",
              isOpen ? "ml-auto" : "mx-auto",
            )}
            aria-label={isOpen ? "Fechar menu lateral" : "Abrir menu lateral"}
            title={isOpen ? "Fechar menu lateral" : "Abrir menu lateral"}
          >
            {isOpen ? (
              <PanelLeftClose className="size-4" />
            ) : (
              <PanelLeftOpen className="size-4" />
            )}
          </button>
        </div>

        <nav className="mt-7 space-y-1" aria-label="Bibliotecas">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname?.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex h-11 w-full min-w-0 items-center gap-3 rounded-md px-3 text-sm font-medium transition",
                  isActive
                    ? "bg-[#fff0e8] text-[#1f1f1f] shadow-[inset_0_0_0_1px_rgba(255,90,31,0.18)]"
                    : "text-[#55554f] hover:bg-white hover:text-[#1f1f1f]",
                  !isOpen && "justify-center px-0",
                )}
                aria-current={isActive ? "page" : undefined}
                title={item.label}
              >
                <item.icon className="size-4 shrink-0 text-[#ff5a1f]" />
                <span
                  className={cn(
                    "min-w-0 truncate whitespace-nowrap",
                    !isOpen && "sr-only",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onPointerDown={startResize}
        onDoubleClick={() => {
          setWidth(SIDEBAR_DEFAULT_WIDTH);
          setIsOpen(true);
        }}
        className={cn(
          "absolute -right-3 top-1/2 hidden h-16 w-6 -translate-y-1/2 cursor-col-resize items-center justify-center rounded-md border border-[#d8d8cc] bg-white text-[#7a7a70] shadow-sm transition hover:text-[#1f1f1f] focus:outline-none focus:ring-2 focus:ring-[#ffcab3] lg:flex",
          !isOpen && "cursor-pointer",
          isResizing && "bg-[#fff0e8] text-[#ff5a1f]",
        )}
        aria-label="Segure e arraste para redimensionar a barra lateral"
        title="Segure e arraste para redimensionar"
      >
        <GripVertical className="size-4" />
      </button>
      </aside>
    </>
  );
}
