import { describe, expect, it } from "vitest";
import { createSeedData } from "@/server/seed";
import { runSimulatorTick } from "@/server/simulator";
import { getAllProviders } from "@/server/store";

describe("seeded Lagos locations", () => {
  it("keeps request and provider coordinates in the inland service corridor", () => {
    const seed = createSeedData();
    const locations = [
      ...seed.providers.map((provider) => provider.location),
      ...seed.requests.flatMap((request) => [
        request.pickup,
        request.destination,
      ]),
    ];

    expect(
      locations.every(
        ({ lat, lng }) =>
          lat >= 6.48 && lat <= 6.62 && lng >= 3.32 && lng <= 3.38,
      ),
    ).toBe(true);
  });

  it("keeps simulated provider movement close to seeded land locations", () => {
    const initialLocations = new Map(
      getAllProviders().map((provider) => [provider.id, provider.location]),
    );

    for (let index = 0; index < 100; index += 1) runSimulatorTick();

    for (const provider of getAllProviders()) {
      const initial = initialLocations.get(provider.id);
      if (!initial)
        throw new Error(`Missing initial location for ${provider.id}`);
      expect(Math.abs(provider.location.lat - initial.lat)).toBeLessThanOrEqual(
        0.0012,
      );
      expect(Math.abs(provider.location.lng - initial.lng)).toBeLessThanOrEqual(
        0.0012,
      );
    }
  });
});
