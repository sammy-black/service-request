import { z } from "zod";
import { REQUEST_STATUSES } from "@/features/requests/types";

export const requestIdSchema = z.string().regex(/^REQ-\d{4}$/);

export const requestListQuerySchema = z.object({
  search: z.string().trim().max(100).default(""),
  status: z.enum(REQUEST_STATUSES).optional(),
  sort: z
    .enum(["id", "customerName", "status", "createdAt", "updatedAt"])
    .default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export type RequestListQuery = z.infer<typeof requestListQuerySchema>;
