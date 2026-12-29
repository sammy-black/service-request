import type { Coordinates } from "@/lib/types";
import type { Provider } from "@/features/providers/types";
import type { RequestEvent } from "@/features/realtime/types";
import type { RequestRecord } from "@/features/requests/types";
import { getAllProviders, getAllRequests, publishEvent } from "@/server/store";

type GlobalWithSimulator = typeof globalThis & {
  __serviceRequestSimulator?: NodeJS.Timeout;
};

const globalWithSimulator = globalThis as GlobalWithSimulator;
let tick = 0;
const providerAnchors = new Map<string, Coordinates>();

const makeEvent = <T extends "provider" | "request">(
  entityType: T,
  entity: T extends "provider" ? Provider : RequestRecord,
  changes: T extends "provider"
    ? Partial<Omit<Provider, "id" | "version">>
    : Partial<Omit<RequestRecord, "id" | "version">>,
): RequestEvent => ({
  eventId: `${entityType}-${entity.id}-${entity.version}`,
  entityType,
  entityId: entity.id,
  version: entity.version,
  timestamp: new Date().toISOString(),
  changes,
});

export const runSimulatorTick = (): void => {
  tick += 1;
  const providers = getAllProviders();
  providers.forEach((provider, index) => {
    if (provider.id === "PRV-205" && tick % 5 !== 0) return;
    const anchor = providerAnchors.get(provider.id) ?? {
      ...provider.location,
    };
    providerAnchors.set(provider.id, anchor);
    const phase = tick * 0.35 + index;
    const location = {
      lat: Number((anchor.lat + Math.sin(phase) * 0.0012).toFixed(4)),
      lng: Number((anchor.lng + Math.cos(phase) * 0.0012).toFixed(4)),
    };
    provider.location = location;
    provider.lastLocationAt = new Date().toISOString();
    provider.version += 1;
    publishEvent(
      makeEvent("provider", provider, {
        location,
        lastLocationAt: provider.lastLocationAt,
      }),
    );
  });

  if (tick % 3 === 0) {
    const request = getAllRequests().find((item) => item.status === "pending");
    const provider = providers.find((item) => item.status === "available");
    if (request && provider) {
      request.status = "accepted";
      request.providerId = provider.id;
      request.updatedAt = new Date().toISOString();
      request.version += 1;
      provider.status = "busy";
      provider.version += 1;
      publishEvent(
        makeEvent("request", request, {
          status: request.status,
          providerId: request.providerId,
          updatedAt: request.updatedAt,
        }),
      );
      publishEvent(
        makeEvent("provider", provider, {
          status: provider.status,
        }),
      );
    }
  }
};

export const startSimulator = (): void => {
  if (process.env.E2E === "true" || process.env.SIMULATOR_ENABLED === "false")
    return;
  if (globalWithSimulator.__serviceRequestSimulator) return;
  globalWithSimulator.__serviceRequestSimulator = setInterval(
    runSimulatorTick,
    4_000,
  );
  globalWithSimulator.__serviceRequestSimulator.unref();
};
