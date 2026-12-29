import { type Coordinates } from "@/lib/types";
import { type Provider } from "@/features/providers/types";
import type { RequestEvent } from "@/features/realtime/types";
import {
  type RequestRecord,
  type RequestStatus,
} from "@/features/requests/types";

const seedBaseTime = Date.UTC(2026, 11, 28, 12, 0, 0);

const serviceLocations: Coordinates[] = [
  { lat: 6.6152, lng: 3.3231 },
  { lat: 6.6018, lng: 3.3515 },
  { lat: 6.5831, lng: 3.3384 },
  { lat: 6.5714, lng: 3.3292 },
  { lat: 6.5598, lng: 3.3506 },
  { lat: 6.5472, lng: 3.3358 },
  { lat: 6.5321, lng: 3.3517 },
  { lat: 6.5208, lng: 3.3675 },
  { lat: 6.5093, lng: 3.3541 },
  { lat: 6.4984, lng: 3.3447 },
  { lat: 6.4906, lng: 3.3595 },
  { lat: 6.5408, lng: 3.3692 },
];

const providers: Provider[] = [
  {
    id: "PRV-201",
    name: "Amina Yusuf",
    status: "available",
    location: { lat: 6.6018, lng: 3.3515 },
    lastLocationAt: "2026-12-28T11:59:40.000Z",
    version: 1,
  },
  {
    id: "PRV-202",
    name: "Chidi Eze",
    status: "busy",
    location: { lat: 6.5598, lng: 3.3506 },
    lastLocationAt: "2026-12-28T11:59:42.000Z",
    version: 1,
  },
  {
    id: "PRV-203",
    name: "Tunde Adebayo",
    status: "available",
    location: { lat: 6.5208, lng: 3.3675 },
    lastLocationAt: "2026-12-28T11:59:45.000Z",
    version: 1,
  },
  {
    id: "PRV-204",
    name: "Ngozi Okafor",
    status: "busy",
    location: { lat: 6.4984, lng: 3.3447 },
    lastLocationAt: "2026-12-28T11:59:48.000Z",
    version: 1,
  },
  {
    id: "PRV-205",
    name: "Femi Balogun",
    status: "offline",
    location: { lat: 6.6152, lng: 3.3231 },
    lastLocationAt: "2026-12-28T11:59:51.000Z",
    version: 1,
  },
  {
    id: "PRV-206",
    name: "Zainab Bello",
    status: "available",
    location: { lat: 6.5408, lng: 3.3692 },
    lastLocationAt: "2026-12-28T11:59:54.000Z",
    version: 1,
  },
];

const statusForIndex = (index: number): RequestStatus => {
  if (index < 12) return "pending";
  if (index < 22) return "accepted";
  if (index < 30) return "completed";
  return "cancelled";
};

const createRequest = (index: number): RequestRecord => {
  const status = statusForIndex(index);
  const createdAt = new Date(seedBaseTime - index * 11 * 60_000).toISOString();
  const providerId =
    status === "pending" ? null : providers[(index * 5) % providers.length].id;

  return {
    id: `REQ-${String(1001 + index).padStart(4, "0")}`,
    customerName: [
      "Adaeze Nwosu",
      "Ibrahim Musa",
      "Kemi Ojo",
      "Tobi Adeyemi",
      "Bola Akinyemi",
      "Seyi Balogun",
      "Amaka Obi",
      "David Okeke",
      "Mariam Lawal",
      "Kunle Ogunleye",
      "Halima Garba",
      "Chukwuemeka Nnamdi",
    ][index % 12],
    providerId,
    status,
    pickup: { ...serviceLocations[index % serviceLocations.length] },
    destination: {
      ...serviceLocations[(index * 5 + 3) % serviceLocations.length],
    },
    createdAt,
    updatedAt:
      status === "pending"
        ? createdAt
        : new Date(seedBaseTime - index * 4 * 60_000).toISOString(),
    version: status === "pending" ? 1 : 2,
  };
};

export const createSeedData = () => ({
  requests: Array.from({ length: 36 }, (_, index) => createRequest(index)),
  providers: providers.map((provider) => ({
    ...provider,
    location: { ...provider.location },
  })),
  events: [],
  listeners: new Set<(event: RequestEvent) => void>(),
});
