import { type Coordinates } from "@/lib/types";

export const PROVIDER_STATUSES = ["available", "busy", "offline"] as const;

export type ProviderStatus = (typeof PROVIDER_STATUSES)[number];

export type Provider = {
  id: string;
  name: string;
  status: ProviderStatus;
  location: Coordinates;
  lastLocationAt: string;
  version: number;
};
