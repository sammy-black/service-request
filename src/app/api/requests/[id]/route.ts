import { NextRequest, NextResponse } from "next/server";
import { requestIdSchema } from "@/features/requests/schemas";
import { errorResponse } from "@/server/errors";
import { getSessionCookieName, getSessionUser } from "@/server/session";
import { getRequestById } from "@/server/store";

type RequestRouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = async (
  request: NextRequest,
  context: RequestRouteContext,
) => {
  const user = getSessionUser(
    request.cookies.get(getSessionCookieName())?.value,
  );

  if (!user) return errorResponse("UNAUTHORIZED");

  const { id } = await context.params;
  const parsedId = requestIdSchema.safeParse(id);

  if (!parsedId.success) {
    return errorResponse("INVALID_INPUT", "Request ID is invalid.");
  }

  const serviceRequest = getRequestById(parsedId.data);

  if (!serviceRequest) {
    return errorResponse("NOT_FOUND");
  }

  return NextResponse.json(serviceRequest);
};
