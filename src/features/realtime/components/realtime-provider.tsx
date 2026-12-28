"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useLiveEvents } from "@/features/realtime/use-live-events";
import type { RealtimeNotification } from "@/features/realtime/notifications";
import type { ConnectionState } from "@/features/realtime/use-live-events";

type RealtimeContextValue = {
  connectionState: ConnectionState;
  notifications: RealtimeNotification[];
  unreadCount: number;
  markAllRead: () => void;
  markRead: (eventId: string) => void;
};

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const liveEvents = useLiveEvents();
  const unreadCount = liveEvents.notifications.filter(
    (notification) => !notification.isRead,
  ).length;
  const value = useMemo<RealtimeContextValue>(
    () => ({
      ...liveEvents,
      unreadCount,
      markAllRead: liveEvents.markAllRead,
      markRead: liveEvents.markRead,
    }),
    [liveEvents, unreadCount],
  );

  return (
    <RealtimeContext.Provider value={value}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context) throw new Error("useRealtime requires RealtimeProvider.");
  return context;
}
