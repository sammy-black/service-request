import { NextResponse } from "next/server";
import { requestIdSchema } from "@/lib/schemas";
import { errorResponse } from "@/server/errors";
import { getRequestById } from "@/server/store";

type RequestRouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = async (_request: Request, context: RequestRouteContext) => {
  const { id } = await context.params;
  const parsedId = requestIdSchema.safeParse(id);

  if (!parsedId.success) {
    return errorResponse("INVALID_INPUT", "Request ID is invalid.");
  }

  const request = getRequestById(parsedId.data);

  if (!request) {
    return errorResponse("NOT_FOUND");
  }

  return NextResponse.json(request);
};
