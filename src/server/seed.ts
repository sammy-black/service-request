import {
  type Provider,
  type RequestRecord,
  type RequestStatus,
} from "@/features/requests/types";

const seedBaseTime = Date.UTC(2026, 11, 28, 12, 0, 0);

const providers: Provider[] = [
  {
    id: "PRV-201",
    name: "Amina Yusuf",
    status: "available",
    location: { lat: 6.5244, lng: 3.3792 },
    lastLocationAt: "2026-12-28T11:59:40.000Z",
    version: 1,
  },
  {
    id: "PRV-202",
    name: "Chidi Eze",
    status: "busy",
    location: { lat: 6.6018, lng: 3.3515 },
    lastLocationAt: "2026-12-28T11:59:42.000Z",
    version: 1,
  },
  {
    id: "PRV-203",
    name: "Tunde Adebayo",
    status: "available",
    location: { lat: 6.4474, lng: 3.3903 },
    lastLocationAt: "2026-12-28T11:59:45.000Z",
    version: 1,
  },
  {
    id: "PRV-204",
    name: "Ngozi Okafor",
    status: "busy",
    location: { lat: 6.4654, lng: 3.4064 },
    lastLocationAt: "2026-12-28T11:59:48.000Z",
    version: 1,
  },
  {
    id: "PRV-205",
    name: "Femi Balogun",
    status: "offline",
    location: { lat: 6.5832, lng: 3.3171 },
    lastLocationAt: "2026-12-28T11:59:51.000Z",
    version: 1,
  },
  {
    id: "PRV-206",
    name: "Zainab Bello",
    status: "available",
    location: { lat: 6.4281, lng: 3.4219 },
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
    pickup: {
      lat: Number((6.39 + ((index * 13) % 28) / 100).toFixed(4)),
      lng: Number((3.31 + ((index * 7) % 24) / 100).toFixed(4)),
    },
    destination: {
      lat: Number((6.41 + ((index * 9) % 26) / 100).toFixed(4)),
      lng: Number((3.33 + ((index * 11) % 22) / 100).toFixed(4)),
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
  listeners: new Set<
    (event: import("@/features/requests/types").RequestEvent) => void
  >(),
});
