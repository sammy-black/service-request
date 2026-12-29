import type { RequestListQuery } from "@/features/requests/schemas";

export const queryKeys = {
  requests: ["requests"] as const,
  requestLists: ["requests", "list"] as const,
  requestList: (query: RequestListQuery) =>
    ["requests", "list", query] as const,
  requestDetails: ["requests", "detail"] as const,
  requestDetail: (id: string) => ["requests", "detail", id] as const,
  providers: ["providers"] as const,
};
