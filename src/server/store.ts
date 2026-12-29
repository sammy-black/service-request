import type { RequestEvent } from "@/features/realtime/types";
import type { Provider } from "@/features/providers/types";
import type { RequestRecord } from "@/features/requests/types";
import { createSeedData } from "@/server/seed";

type StoreState = {
  requests: RequestRecord[];
  providers: Provider[];
  events: RequestEvent[];
  listeners: Set<(event: RequestEvent) => void>;
};

type GlobalWithStore = typeof globalThis & {
  __serviceRequestStore?: StoreState;
};

const globalWithStore = globalThis as GlobalWithStore;

const getStore = (): StoreState => {
  globalWithStore.__serviceRequestStore ??= createSeedData();
  globalWithStore.__serviceRequestStore.events ??= [];
  globalWithStore.__serviceRequestStore.listeners ??= new Set();
  return globalWithStore.__serviceRequestStore;
};

export const getAllRequests = (): RequestRecord[] => getStore().requests;

export const getRequestById = (id: string): RequestRecord | undefined =>
  getStore().requests.find((request) => request.id === id);

export const getAllProviders = (): Provider[] => getStore().providers;

export const publishEvent = (event: RequestEvent): void => {
  const store = getStore();
  store.events.push(event);
  if (store.events.length > 100) store.events.shift();
  store.listeners.forEach((listener) => listener(event));
};

export const subscribeToEvents = (listener: (event: RequestEvent) => void) => {
  const store = getStore();
  store.listeners.add(listener);
  return () => {
    store.listeners.delete(listener);
  };
};

export const getEventsAfter = (eventId?: string): RequestEvent[] => {
  const events = getStore().events;
  if (!eventId) return [];
  const index = events.findIndex((event) => event.eventId === eventId);
  return index < 0 ? [] : events.slice(index + 1);
};

export const cancelRequest = (
  id: string,
  updatedAt: string,
): RequestRecord | undefined => {
  const request = getRequestById(id);

  if (!request || request.status !== "pending") return undefined;

  request.status = "cancelled";
  request.updatedAt = updatedAt;
  request.version += 1;
  publishEvent({
    eventId: `request-${request.id}-${request.version}`,
    entityType: "request",
    entityId: request.id,
    version: request.version,
    timestamp: updatedAt,
    changes: { status: request.status, updatedAt: request.updatedAt },
  });
  return request;
};
