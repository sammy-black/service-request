import { type Coordinates } from "@/lib/types";

export const REQUEST_STATUSES = [
  "pending",
  "accepted",
  "completed",
  "cancelled",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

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
