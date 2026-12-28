import { NextResponse } from "next/server";
import { requestIdSchema } from "@/lib/schemas";
import { getRequestById } from "@/server/store";

type RequestRouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = async (_request: Request, context: RequestRouteContext) => {
  const { id } = await context.params;
  const parsedId = requestIdSchema.safeParse(id);

  if (!parsedId.success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "Request ID is invalid." } },
      { status: 400 },
    );
  }

  const request = getRequestById(parsedId.data);

  if (!request) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Request was not found." } },
      { status: 404 },
    );
  }

  return NextResponse.json(request);
};
