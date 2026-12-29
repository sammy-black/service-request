import { type Provider } from "@/features/providers/types";
import { type RequestRecord } from "@/features/requests/types";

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
