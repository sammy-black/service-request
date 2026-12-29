import type {
  RequestListResult,
  RequestRecord,
} from "@/features/requests/types";
import { apiRequest } from "@/lib/api-client";

export const fetchRequests = (query: URLSearchParams) =>
  apiRequest<RequestListResult>(`/api/requests?${query}`);

export const fetchRequest = (id: string) =>
  apiRequest<RequestRecord>(`/api/requests/${id}`);
