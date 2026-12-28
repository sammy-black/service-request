import { NextRequest, NextResponse } from "next/server";
import { requestListQuerySchema } from "@/lib/schemas";
import { errorResponse } from "@/server/errors";
import { listRequests } from "@/server/requests";

export const GET = (request: NextRequest) => {
  const parsedQuery = requestListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!parsedQuery.success) {
    return errorResponse("INVALID_INPUT", "Request query is invalid.");
  }

  return NextResponse.json(listRequests(parsedQuery.data));
};
