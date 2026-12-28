import { NextRequest, NextResponse } from "next/server";
import { requestListQuerySchema } from "@/lib/schemas";
import { listRequests } from "@/server/requests";

export const GET = (request: NextRequest) => {
  const parsedQuery = requestListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!parsedQuery.success) {
    return NextResponse.json(
      {
        error: { code: "INVALID_QUERY", message: "Request query is invalid." },
      },
      { status: 400 },
    );
  }

  return NextResponse.json(listRequests(parsedQuery.data));
};
