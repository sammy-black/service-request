export const REQUEST_STATUSES = [
  "pending",
  "accepted",
  "completed",
  "cancelled",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PROVIDER_STATUSES = ["available", "busy", "offline"] as const;

export type ProviderStatus = (typeof PROVIDER_STATUSES)[number];

export type Coordinates = {
  lat: number;
  lng: number;
};

export type RequestRecord = {
  id: string;
  customerName: string;
  providerId: string | null;
  status: RequestStatus;
  pickup: Coordinates;
  destination: Coordinates;
  createdAt: string;
  updatedAt: string;
  version: number;
};

export type Provider = {
  id: string;
  name: string;
  status: ProviderStatus;
  location: Coordinates;
  lastLocationAt: string;
  version: number;
};

export type RequestEvent = {
  eventId: string;
  entityType: "request" | "provider";
  entityId: string;
  version: number;
  timestamp: string;
  changes:
    | Partial<Omit<RequestRecord, "id" | "version">>
    | Partial<Omit<Provider, "id" | "version">>;
};

export type UserRole = "admin" | "viewer";

export type User = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

export type RequestListResult = {
  items: RequestRecord[];
  page: {
    current: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  statusCounts: Record<RequestStatus, number>;
};
