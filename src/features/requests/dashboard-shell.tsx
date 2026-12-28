"use client";

import { LayoutDashboard, PanelLeft } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import LogoutButton from "@/features/auth/logout-button";
import { ThemeToggle } from "@/features/requests/theme-toggle";
import type { User } from "@/features/requests/types";

export function DashboardShell({
  user,
  children,
}: {
  user: User;
  children: ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={`min-h-screen lg:grid ${isCollapsed ? "lg:grid-cols-[4.5rem_minmax(0,1fr)]" : "lg:grid-cols-[15rem_minmax(0,1fr)]"}`}
    >
      <aside
        className={`z-20 flex items-center justify-between border-b border-(--border) bg-(--surface) px-4 py-3 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:items-stretch lg:justify-start lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-0 lg:py-0 ${isCollapsed ? "max-lg:hidden" : ""}`}
      >
        <Link
          aria-label="DispatchDesk overview"
          className="flex min-h-16 items-center gap-3 px-1 text-sm font-bold tracking-wide text-(--accent) lg:border-b lg:border-(--border) lg:px-5"
          href="/"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--accent) text-white">
            D
          </span>
          <span className={isCollapsed ? "lg:hidden" : ""}>DISPATCHDESK</span>
        </Link>
        <nav aria-label="Main navigation" className="lg:px-3 lg:pt-5">
          <Link
            aria-current="page"
            className={`flex min-h-10 items-center justify-center gap-3 rounded-md bg-(--accent)/10 px-3 text-sm font-medium text-(--accent) outline-none focus-visible:ring-2 focus-visible:ring-(--accent) lg:justify-start ${isCollapsed ? "lg:px-2" : ""}`}
            href="/"
            title={isCollapsed ? "Overview" : undefined}
          >
            <LayoutDashboard aria-hidden="true" size={18} />
            <span className={isCollapsed ? "lg:sr-only" : ""}>Overview</span>
          </Link>
        </nav>
        <div className="flex items-center gap-3 lg:mt-auto lg:block lg:border-t lg:border-(--border) lg:p-4">
          <div className="hidden min-w-0 lg:flex lg:items-center lg:gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-(--border) text-xs font-semibold">
              {initials}
            </span>
            <div className={isCollapsed ? "lg:hidden" : "min-w-0"}>
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="mt-0.5 text-xs text-(--muted) capitalize">
                {user.role}
              </p>
            </div>
          </div>
          <div className={isCollapsed ? "lg:mt-3" : "lg:mt-4"}>
            <LogoutButton compact={isCollapsed} />
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex h-[4.25rem] items-center justify-between gap-3 border-b border-(--border) bg-(--background)/95 px-3 backdrop-blur sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Button
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="size-10 min-h-10 shrink-0 px-0"
              onClick={() => setIsCollapsed((current) => !current)}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              type="button"
              variant="outline"
            >
              <PanelLeft aria-hidden="true" size={20} />
            </Button>
            <span
              aria-hidden="true"
              className="mx-1 hidden h-6 border-l border-(--border) sm:block"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <span
              aria-label={`Account: ${user.name}`}
              className="flex size-9 items-center justify-center rounded-full border border-(--border) bg-(--surface) text-xs font-semibold"
              role="img"
            >
              {initials}
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-7">{children}</main>
      </div>
    </div>
  );
}
