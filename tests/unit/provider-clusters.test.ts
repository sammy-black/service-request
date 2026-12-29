import { describe, expect, it } from "vitest";
import { clusterProviders } from "@/features/providers/cluster-providers";
import type { Provider } from "@/features/providers/types";

const provider = (id: string, longitude: number): Provider => ({
  id,
  name: id,
  status: "available",
  location: { lat: 0, lng: longitude },
  lastLocationAt: "2026-12-28T12:00:00.000Z",
  version: 1,
});

describe("provider map clustering", () => {
  it("groups nearby providers and leaves distant providers separate", () => {
    const clusters = clusterProviders(
      [provider("PRV-1", 0), provider("PRV-2", 20), provider("PRV-3", 100)],
      ({ lat, lng }) => ({ x: lng, y: lat }),
      48,
    );

    expect(clusters).toHaveLength(2);
    expect(clusters[0].providers.map(({ id }) => id)).toEqual([
      "PRV-1",
      "PRV-2",
    ]);
    expect(clusters[0].center).toEqual({ lat: 0, lng: 10 });
    expect(clusters[1].providers.map(({ id }) => id)).toEqual(["PRV-3"]);
  });
});
