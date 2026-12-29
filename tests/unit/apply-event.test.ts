import { describe, expect, it } from "vitest";
import type { RequestRecord } from "@/features/requests/types";
import type { RequestEvent } from "@/features/realtime/types";
import { applyEventToEntity } from "@/features/realtime/apply-event";

const request: RequestRecord = {
  id: "REQ-1001",
  customerName: "Adaeze Nwosu",
  providerId: null,
  status: "pending",
  pickup: { lat: 6.5, lng: 3.3 },
  destination: { lat: 6.4, lng: 3.4 },
  createdAt: "2026-12-28T12:00:00.000Z",
  updatedAt: "2026-12-28T12:00:00.000Z",
  version: 1,
};

const event = (eventId: string, version: number): RequestEvent => ({
  eventId,
  entityType: "request",
  entityId: request.id,
  version,
  timestamp: "2026-12-28T12:01:00.000Z",
  changes: { status: "accepted", providerId: "PRV-201" },
});

describe("applyEventToEntity", () => {
  it("applies a newer event once and ignores its duplicate", () => {
    const first = applyEventToEntity(request, event("evt-2", 2), new Set());
    const duplicate = applyEventToEntity(
      first.entity,
      event("evt-2", 2),
      first.seenEventIds,
    );

    expect(first.applied).toBe(true);
    expect(first.entity?.status).toBe("accepted");
    expect(duplicate.applied).toBe(false);
    expect(duplicate.entity).toEqual(first.entity);
  });

  it("does not let an older version overwrite newer state", () => {
    const newer = { ...request, status: "completed" as const, version: 3 };
    const result = applyEventToEntity(newer, event("evt-2", 2), new Set());

    expect(result.applied).toBe(false);
    expect(result.entity).toEqual(newer);
  });
});
