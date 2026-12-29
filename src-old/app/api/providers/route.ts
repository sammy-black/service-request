import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/server/errors";
import { getSessionCookieName, getSessionUser } from "@/server/session";
import { getAllProviders } from "@/server/store";

export const GET = (request: NextRequest) => {
  const user = getSessionUser(
    request.cookies.get(getSessionCookieName())?.value,
  );

  if (!user) return errorResponse("UNAUTHORIZED");

  return NextResponse.json({ items: getAllProviders() });
};
