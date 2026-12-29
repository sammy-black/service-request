import { NextRequest, NextResponse } from "next/server";
import { requestListQuerySchema } from "@/features/requests/schemas";
import { errorResponse } from "@/server/errors";
import { getSessionCookieName, getSessionUser } from "@/server/session";
import { listRequests } from "@/server/requests";

export const GET = (request: NextRequest) => {
  const user = getSessionUser(
    request.cookies.get(getSessionCookieName())?.value,
  );

  if (!user) return errorResponse("UNAUTHORIZED");

  const parsedQuery = requestListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!parsedQuery.success) {
    return errorResponse("INVALID_INPUT", "Request query is invalid.");
  }

  return NextResponse.json(listRequests(parsedQuery.data));
};
