import type { Coordinates } from "@/lib/types";
import type { Provider } from "@/features/providers/types";

type Point = { x: number; y: number };

export type ProviderCluster = {
  providers: Provider[];
  center: Coordinates;
};

export const clusterProviders = (
  providers: Provider[],
  project: (location: Coordinates) => Point,
  radius = 48,
): ProviderCluster[] => {
  const parents = providers.map((_, index) => index);
  const findRoot = (index: number): number => {
    if (parents[index] === index) return index;
    const root = findRoot(parents[index]);
    parents[index] = root;
    return root;
  };
  const join = (first: number, second: number) => {
    const firstRoot = findRoot(first);
    const secondRoot = findRoot(second);
    if (firstRoot !== secondRoot) parents[secondRoot] = firstRoot;
  };
  const points = providers.map((provider) => project(provider.location));

  for (let first = 0; first < providers.length; first += 1) {
    for (let second = first + 1; second < providers.length; second += 1) {
      const deltaX = points[first].x - points[second].x;
      const deltaY = points[first].y - points[second].y;
      if (Math.hypot(deltaX, deltaY) <= radius) join(first, second);
    }
  }

  const groups = new Map<number, Provider[]>();
  providers.forEach((provider, index) => {
    const root = findRoot(index);
    groups.set(root, [...(groups.get(root) ?? []), provider]);
  });

  return [...groups.values()].map((group) => ({
    providers: group,
    center: {
      lat:
        group.reduce((sum, provider) => sum + provider.location.lat, 0) /
        group.length,
      lng:
        group.reduce((sum, provider) => sum + provider.location.lng, 0) /
        group.length,
    },
  }));
};
