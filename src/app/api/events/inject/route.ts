import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { RequestEvent } from "@/features/realtime/types";
import { errorResponse } from "@/server/errors";
import { getSessionCookieName, getSessionUser } from "@/server/session";
import { publishEvent } from "@/server/store";
import {
  providerEventChangesSchema,
  requestEventChangesSchema,
} from "@/features/realtime/schemas";
import { hasSameOrigin } from "@/server/origin";

const eventSchema = z.object({
  eventId: z.string().min(1),
  entityType: z.enum(["request", "provider"]),
  entityId: z.string().min(1),
  version: z.number().int().positive(),
  timestamp: z.string().datetime(),
  changes: z.record(z.string(), z.unknown()),
});

export const POST = async (request: NextRequest) => {
  if (process.env.E2E !== "true") return errorResponse("NOT_FOUND");
  if (!hasSameOrigin(request)) return errorResponse("INVALID_INPUT");
  const user = getSessionUser(
    request.cookies.get(getSessionCookieName())?.value,
  );
  if (!user) {
    return errorResponse("UNAUTHORIZED");
  }
  if (user.role !== "admin") return errorResponse("FORBIDDEN");
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("INVALID_INPUT");
  }
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) return errorResponse("INVALID_INPUT");
  const changeSchema =
    parsed.data.entityType === "request"
      ? requestEventChangesSchema
      : providerEventChangesSchema;
  const changes = changeSchema.safeParse(parsed.data.changes);
  if (!changes.success) return errorResponse("INVALID_INPUT");
  publishEvent({ ...parsed.data, changes: changes.data } as RequestEvent);
  return NextResponse.json({ accepted: true });
};
