import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/features/auth/schemas";
import { errorResponse } from "@/server/errors";
import { hasSameOrigin } from "@/server/origin";
import {
  authenticateUser,
  createSession,
  getSessionCookieName,
  getSessionCookieOptions,
} from "@/server/session";

export const POST = async (request: NextRequest) => {
  if (!hasSameOrigin(request)) {
    return errorResponse("FORBIDDEN", "Request origin is not allowed.");
  }

  const body: unknown = await request.json().catch(() => undefined);
  const parsedBody = loginSchema.safeParse(body);

  if (!parsedBody.success)
    return errorResponse("INVALID_INPUT", "Email or password is invalid.");

  const user = authenticateUser(
    parsedBody.data.email,
    parsedBody.data.password,
  );

  if (!user)
    return errorResponse("UNAUTHORIZED", "Email or password is incorrect.");

  const session = createSession(user);
  const response = NextResponse.json({ user });
  response.cookies.set(
    getSessionCookieName(),
    session.sessionId,
    getSessionCookieOptions(),
  );
  return response;
};
