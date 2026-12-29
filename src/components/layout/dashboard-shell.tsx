"use client";

import {
  ClipboardList,
  LayoutDashboard,
  MapPinned,
  PanelLeft,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AccountMenu } from "@/features/auth/components/account-menu";
import { NotificationBell } from "@/features/realtime/components/notification-bell";
import { RealtimeProvider } from "@/features/realtime/components/realtime-provider";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { User } from "@/features/auth/types";

export function DashboardShell({
  user,
  children,
}: {
  user: User;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const overviewActive = pathname === "/";
  const requestsActive =
    pathname === "/requests" || pathname.startsWith("/requests/");
  const liveActive = pathname === "/live";

  return (
    <RealtimeProvider>
      <div
        className={`min-h-screen lg:grid ${isCollapsed ? "lg:grid-cols-[3.25rem_minmax(0,1fr)]" : "lg:grid-cols-[15rem_minmax(0,1fr)]"}`}
      >
        <aside
          className={`z-20 flex items-center justify-between border-b border-(--border) bg-(--surface) px-4 py-3 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:items-stretch lg:justify-start lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-0 lg:py-0 ${isCollapsed ? "max-lg:hidden" : ""}`}
        >
          <Link
            aria-label="DispatchDesk overview"
            className={`flex min-h-16 items-center gap-3 px-1 text-sm font-bold tracking-wide text-(--accent) lg:border-b lg:border-(--border) ${isCollapsed ? "lg:justify-center lg:px-0" : "lg:px-5"}`}
            href="/"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--accent) text-white">
              D
            </span>
            <span className={isCollapsed ? "lg:hidden" : ""}>DISPATCHDESK</span>
          </Link>
          <nav
            aria-label="Main navigation"
            className={`${isCollapsed ? "lg:px-1" : "lg:px-3"} lg:pt-5`}
          >
            <Link
              aria-current={overviewActive ? "page" : undefined}
              className={`flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-(--accent) ${overviewActive ? "bg-(--accent)/10 text-(--accent)" : "text-(--foreground) hover:bg-(--background)"} ${isCollapsed ? "lg:justify-center lg:px-0" : "lg:justify-start"}`}
              href="/"
              title={isCollapsed ? "Overview" : undefined}
            >
              <LayoutDashboard aria-hidden="true" size={18} />
              <span className={isCollapsed ? "lg:sr-only" : ""}>Overview</span>
            </Link>
            <Link
              aria-current={requestsActive ? "page" : undefined}
              className={`mt-1 flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-(--accent) ${requestsActive ? "bg-(--accent)/10 text-(--accent)" : "text-(--foreground) hover:bg-(--background)"} ${isCollapsed ? "lg:justify-center lg:px-0" : "lg:justify-start"}`}
              href="/requests"
              title={isCollapsed ? "Requests" : undefined}
            >
              <ClipboardList aria-hidden="true" size={18} />
              <span className={isCollapsed ? "lg:sr-only" : ""}>Requests</span>
            </Link>
            <Link
              aria-current={liveActive ? "page" : undefined}
              className={`mt-1 flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-(--accent) ${liveActive ? "bg-(--accent)/10 text-(--accent)" : "text-(--foreground) hover:bg-(--background)"} ${isCollapsed ? "lg:justify-center lg:px-0" : "lg:justify-start"}`}
              href="/live"
              title={isCollapsed ? "Live Map" : undefined}
            >
              <MapPinned aria-hidden="true" size={18} />
              <span className={isCollapsed ? "lg:sr-only" : ""}>Live Map</span>
            </Link>
          </nav>
          <div
            className={`hidden items-center gap-3 lg:mt-auto lg:block lg:border-t lg:border-(--border) ${isCollapsed ? "lg:p-1" : "lg:p-3"}`}
          >
            <AccountMenu
              collapsed={isCollapsed}
              location="sidebar"
              user={user}
            />
          </div>
        </aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-(--border) bg-(--background)/95 px-3 backdrop-blur sm:px-5">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <Button
                aria-expanded={!isCollapsed}
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="size-11 min-h-11 shrink-0 rounded-full px-0 text-accent hover:bg-accent/10 aria-expanded:bg-accent/10 aria-expanded:text-accent [&_svg]:size-[22px] [&_svg]:shrink-0"
                onClick={() => setIsCollapsed((current) => !current)}
                title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                type="button"
                variant="ghost"
              >
                <PanelLeft aria-hidden="true" size={22} strokeWidth={1.8} />
              </Button>
              <span
                aria-hidden="true"
                className="mx-1 hidden h-6 border-l border-(--border) sm:block"
              />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <NotificationBell />
              <ThemeToggle />
              <AccountMenu location="topbar" user={user} />
            </div>
          </header>
          <main className="w-full p-4 sm:p-7">{children}</main>
        </div>
      </div>
    </RealtimeProvider>
  );
}
