import { z } from "zod";
import { PROVIDER_STATUSES, REQUEST_STATUSES } from "@/features/requests/types";

export const requestIdSchema = z.string().regex(/^REQ-\d{4}$/);

export const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

export const sessionTtlSchema = z.coerce.number().int().min(60).max(2_592_000);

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

const coordinatesSchema = z.object({ lat: z.number(), lng: z.number() });

export const requestEventChangesSchema = z.object({
  customerName: z.string().optional(),
  providerId: z.string().nullable().optional(),
  status: z.enum(REQUEST_STATUSES).optional(),
  pickup: coordinatesSchema.optional(),
  destination: coordinatesSchema.optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const providerEventChangesSchema = z.object({
  name: z.string().optional(),
  status: z.enum(PROVIDER_STATUSES).optional(),
  location: coordinatesSchema.optional(),
  lastLocationAt: z.string().optional(),
});
