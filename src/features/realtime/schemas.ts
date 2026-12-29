import { z } from "zod";
import { PROVIDER_STATUSES } from "@/features/providers/types";
import { REQUEST_STATUSES } from "@/features/requests/types";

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
