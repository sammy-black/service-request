import type { RequestEvent } from "@/features/realtime/types";

export type EventApplication<T> = {
  entity: T | undefined;
  seenEventIds: Set<string>;
  applied: boolean;
};

export const applyEventToEntity = <T extends { id: string; version: number }>(
  entity: T | undefined,
  event: RequestEvent,
  seenEventIds: ReadonlySet<string>,
): EventApplication<T> => {
  const nextSeen = new Set(seenEventIds);
  if (nextSeen.has(event.eventId))
    return { entity, seenEventIds: nextSeen, applied: false };
  nextSeen.add(event.eventId);
  if (
    !entity ||
    entity.id !== event.entityId ||
    event.version <= entity.version
  ) {
    return { entity, seenEventIds: nextSeen, applied: false };
  }
  return {
    entity: { ...entity, ...event.changes, version: event.version },
    seenEventIds: nextSeen,
    applied: true,
  };
};
