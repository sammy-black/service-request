import { NextRequest, NextResponse } from "next/server";
import { requestIdSchema } from "@/features/requests/schemas";
import { errorResponse } from "@/server/errors";
import { hasSameOrigin } from "@/server/origin";
import { getSessionCookieName, getSessionUser } from "@/server/session";
import { cancelRequest, getRequestById } from "@/server/store";

type CancelRouteContext = {
  params: Promise<{ id: string }>;
};

export const POST = async (
  request: NextRequest,
  context: CancelRouteContext,
) => {
  const user = getSessionUser(
    request.cookies.get(getSessionCookieName())?.value,
  );

  if (!user) return errorResponse("UNAUTHORIZED");
  if (!hasSameOrigin(request)) {
    return errorResponse("FORBIDDEN", "Request origin is not allowed.");
  }
  if (user.role !== "admin") return errorResponse("FORBIDDEN");

  const { id } = await context.params;
  const parsedId = requestIdSchema.safeParse(id);

  if (!parsedId.success)
    return errorResponse("INVALID_INPUT", "Request ID is invalid.");

  const existingRequest = getRequestById(parsedId.data);

  if (!existingRequest) return errorResponse("NOT_FOUND");
  if (existingRequest.status !== "pending") return errorResponse("CONFLICT");

  const cancelledRequest = cancelRequest(
    parsedId.data,
    new Date().toISOString(),
  );

  if (!cancelledRequest) return errorResponse("CONFLICT");

  return NextResponse.json(cancelledRequest);
};
