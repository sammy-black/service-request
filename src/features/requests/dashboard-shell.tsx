import Link from "next/link";
import type { ReactNode } from "react";
import LogoutButton from "@/features/auth/logout-button";
import type { User } from "@/features/requests/types";
import { ThemeToggle } from "@/features/requests/theme-toggle";

export function DashboardShell({
  user,
  children,
}: {
  user: User;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="border-b border-(--border) bg-(--surface) p-5 lg:min-h-screen lg:border-r lg:border-b-0">
        <Link
          className="text-sm font-bold tracking-wide text-(--accent)"
          href="/"
        >
          DISPATCHDESK
        </Link>
        <p className="mt-1 text-xs text-(--muted)">Service operations</p>
        <nav aria-label="Main navigation" className="mt-7">
          <Link
            aria-current="page"
            className="block rounded-md bg-(--accent)/10 px-3 py-2 text-sm font-medium text-(--accent) outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
            href="/"
          >
            Overview
          </Link>
        </nav>
        <div className="mt-8 hidden border-t border-(--border) pt-5 lg:block">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="mt-1 text-xs text-(--muted) capitalize">{user.role}</p>
          <div className="mt-4">
            <LogoutButton />
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-(--border) bg-(--background)/95 px-4 py-3 backdrop-blur sm:px-7">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">Operations overview</p>
            <p className="truncate text-xs text-(--muted)">
              Signed in as {user.name} · {user.role}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <div className="lg:hidden">
              <LogoutButton />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-7">{children}</main>
      </div>
    </div>
  );
}
