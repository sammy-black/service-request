"use client";

import { Popover } from "@base-ui/react/popover";
import type { User } from "@/features/requests/types";
import LogoutButton from "@/features/auth/components/logout-button";

export function AccountMenu({
  user,
  location,
  collapsed = false,
}: {
  user: User;
  location: "sidebar" | "topbar";
  collapsed?: boolean;
}) {
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const isTopbar = location === "topbar";

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Account options for ${user.name}`}
        className={
          isTopbar
            ? "flex size-10 shrink-0 items-center justify-center rounded-full bg-(--surface) text-xs font-semibold transition-colors outline-none hover:bg-(--accent)/5 focus-visible:ring-2 focus-visible:ring-(--accent)"
            : `flex min-h-11 items-center rounded-lg text-left transition-colors outline-none hover:bg-(--accent)/5 focus-visible:ring-2 focus-visible:ring-(--accent) ${collapsed ? "w-full justify-center p-1" : "w-full gap-3 p-2"}`
        }
        title={isTopbar || collapsed ? user.name : undefined}
        type="button"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--background) text-xs font-semibold">
          {initials}
        </span>
        {!isTopbar && !collapsed ? (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">
              {user.name}
            </span>
            <span className="mt-0.5 block text-xs text-(--muted) capitalize">
              {user.role}
            </span>
          </span>
        ) : null}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          align={isTopbar ? "end" : "start"}
          className="z-50"
          side={isTopbar ? "bottom" : collapsed ? "right" : "top"}
          sideOffset={8}
        >
          <Popover.Popup className="w-72 overflow-hidden rounded-xl border border-(--border) bg-(--surface) text-(--foreground) shadow-lg outline-none">
            <div className="border-b border-(--border) px-4 py-3">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="mt-1 truncate text-xs text-(--muted)">
                {user.email}
              </p>
              <span className="mt-2 inline-flex rounded-full bg-(--accent)/10 px-2 py-0.5 text-xs font-medium text-(--accent) capitalize">
                {user.role}
              </span>
            </div>
            <div className="p-2">
              <LogoutButton className="w-full justify-start border-0 px-3 hover:bg-(--accent)/5" />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
