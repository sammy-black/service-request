import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/server/errors";
import { hasSameOrigin } from "@/server/origin";
import {
  destroySession,
  getSessionCookieName,
  getSessionCookieOptions,
} from "@/server/session";

export const POST = (request: NextRequest) => {
  if (!hasSameOrigin(request)) {
    return errorResponse("FORBIDDEN", "Request origin is not allowed.");
  }

  destroySession(request.cookies.get(getSessionCookieName())?.value);
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(getSessionCookieName(), "", {
    ...getSessionCookieOptions(),
    maxAge: 0,
  });
  return response;
};
