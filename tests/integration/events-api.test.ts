import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/events/route";
import { POST } from "@/app/api/events/inject/route";
import { createSignedInRequest } from "./request-helper";

describe("event routes", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("requires a session for the stream", async () => {
    const response = await GET(new NextRequest("http://localhost/api/events"));
    expect(response.status).toBe(401);
  });

  it("accepts validated event injection only in E2E mode", async () => {
    vi.stubEnv("E2E", "true");
    const request = createSignedInRequest(
      "http://localhost/api/events/inject",
      "admin",
      {
        origin: "http://localhost",
        "content-type": "application/json",
      },
    );
    const event = {
      eventId: "test-provider-version-2",
      entityType: "provider",
      entityId: "PRV-201",
      version: 2,
      timestamp: new Date().toISOString(),
      changes: { status: "busy" },
    };
    const response = await POST(
      new NextRequest("http://localhost/api/events/inject", {
        method: "POST",
        headers: request.headers,
        body: JSON.stringify(event),
      }),
    );
    expect(response.status).toBe(200);
  });
});
