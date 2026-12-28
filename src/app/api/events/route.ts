import { NextRequest } from "next/server";
import { getSessionCookieName, getSessionUser } from "@/server/session";
import { getEventsAfter, subscribeToEvents } from "@/server/store";
import { startSimulator } from "@/server/simulator";
import type { RequestEvent } from "@/features/requests/types";

export const dynamic = "force-dynamic";

export const GET = (request: NextRequest) => {
  const user = getSessionUser(
    request.cookies.get(getSessionCookieName())?.value,
  );
  if (!user) {
    return Response.json(
      {
        error: { code: "UNAUTHORIZED", message: "Please sign in to continue." },
      },
      { status: 401 },
    );
  }

  startSimulator();
  const encoder = new TextEncoder();
  let unsubscribe: () => void = () => {};
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: RequestEvent) => {
        controller.enqueue(
          encoder.encode(
            `id: ${event.eventId}\ndata: ${JSON.stringify(event)}\n\n`,
          ),
        );
      };
      getEventsAfter(request.headers.get("last-event-id") ?? undefined).forEach(
        send,
      );
      unsubscribe = subscribeToEvents(send);
      heartbeat = setInterval(
        () => controller.enqueue(encoder.encode(": keepalive\n\n")),
        15_000,
      );
      request.signal.addEventListener(
        "abort",
        () => {
          unsubscribe();
          if (heartbeat) clearInterval(heartbeat);
          try {
            controller.close();
          } catch {
            return;
          }
        },
        { once: true },
      );
    },
    cancel() {
      unsubscribe();
      if (heartbeat) clearInterval(heartbeat);
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
};
