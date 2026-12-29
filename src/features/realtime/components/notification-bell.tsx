"use client";

import { Popover } from "@base-ui/react/popover";
import { formatDistanceToNow } from "date-fns";
import { Bell } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRealtime } from "@/features/realtime/components/realtime-provider";

export function NotificationBell() {
  const { notifications, unreadCount, markAllRead, markRead } = useRealtime();

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Notifications, ${unreadCount} unread`}
        className="relative flex size-11 shrink-0 items-center justify-center rounded-full outline-none hover:bg-(--accent)/5 focus-visible:ring-2 focus-visible:ring-(--accent)"
        type="button"
      >
        <Bell aria-hidden="true" className="size-5" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-(--accent) px-1 text-[10px] leading-none font-semibold text-white"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          align="end"
          className="z-[1100]"
          side="bottom"
          sideOffset={8}
        >
          <Popover.Popup className="w-[min(24rem,calc(100vw-1rem))] overflow-hidden rounded-xl border border-(--border) bg-(--surface) text-(--foreground) shadow-xl outline-none">
            <div className="flex items-center justify-between gap-3 border-b border-(--border) px-4 py-3">
              <div>
                <h2 className="font-semibold">Notifications</h2>
                <p className="text-xs text-(--muted)">
                  Request and provider status updates
                </p>
              </div>
              <Button
                className="min-h-9 px-2 text-xs"
                disabled={unreadCount === 0}
                onClick={markAllRead}
                type="button"
                variant="ghost"
              >
                Mark all read
              </Button>
            </div>
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-(--muted)">
                You’re all caught up. New status updates will show here.
              </p>
            ) : (
              <ul
                aria-label="Recent notifications"
                className="max-h-[min(28rem,calc(100vh-10rem))] divide-y divide-(--border) overflow-y-auto"
              >
                {notifications.map((notification) => (
                  <li key={notification.eventId}>
                    <Link
                      aria-label={`${notification.message}, ${notification.isRead ? "read" : "new"}`}
                      className="flex gap-3 px-4 py-3 outline-none hover:bg-(--background) focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-inset"
                      href={notification.href}
                      onClick={() => markRead(notification.eventId)}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.isRead ? "bg-(--border)" : "bg-(--accent)"}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">
                          {notification.message}
                        </span>
                        <time
                          className="mt-1 block text-xs text-(--muted)"
                          dateTime={notification.timestamp}
                        >
                          {formatDistanceToNow(
                            new Date(notification.timestamp),
                            { addSuffix: true },
                          )}
                        </time>
                      </span>
                      {!notification.isRead ? (
                        <span className="shrink-0 text-xs font-medium text-(--accent)">
                          New
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
