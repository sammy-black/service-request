import type { RequestEvent } from "@/features/requests/types";

export type RealtimeNotification = {
  eventId: string;
  entityType: RequestEvent["entityType"];
  entityId: string;
  timestamp: string;
  message: string;
  href: string;
  isRead: boolean;
};

export const createRealtimeNotification = (
  event: RequestEvent,
): RealtimeNotification | undefined => {
  const status = event.changes.status;
  if (typeof status !== "string") return undefined;

  const message =
    event.entityType === "request"
      ? `Request ${event.entityId} ${status}`
      : `Provider ${event.entityId} is now ${status}`;

  return {
    eventId: event.eventId,
    entityType: event.entityType,
    entityId: event.entityId,
    timestamp: event.timestamp,
    message,
    href:
      event.entityType === "request" ? `/requests/${event.entityId}` : "/live",
    isRead: false,
  };
};
