import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET as getRequestDetails } from "@/app/api/requests/[id]/route";
import { GET as getRequests } from "@/app/api/requests/route";
import { GET as getProviders } from "@/app/api/providers/route";
import { createSignedInRequest } from "./request-helper";

describe("request and provider routes", () => {
  it("filters requests and returns page metadata with global status counts", async () => {
    const response = getRequests(
      createSignedInRequest(
        "http://localhost/api/requests?status=pending&page=2&pageSize=3",
      ),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.items).toHaveLength(3);
    expect(
      body.items.every((item: { status: string }) => item.status === "pending"),
    ).toBe(true);
    expect(body.page).toEqual({
      current: 2,
      pageSize: 3,
      totalItems: 12,
      totalPages: 4,
    });
    expect(body.statusCounts).toEqual({
      pending: 12,
      accepted: 10,
      completed: 8,
      cancelled: 6,
    });
  });

  it("returns a validation error for invalid query parameters", async () => {
    const response = getRequests(
      createSignedInRequest(
        "http://localhost/api/requests?page=zero&status=unknown",
      ),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("INVALID_INPUT");
  });

  it("returns request details and a not found response", async () => {
    const found = await getRequestDetails(
      createSignedInRequest("http://localhost"),
      {
        params: Promise.resolve({ id: "REQ-1001" }),
      },
    );
    const missing = await getRequestDetails(
      createSignedInRequest("http://localhost"),
      {
        params: Promise.resolve({ id: "REQ-9999" }),
      },
    );

    expect(found.status).toBe(200);
    expect((await found.json()).id).toBe("REQ-1001");
    expect(missing.status).toBe(404);
    expect((await missing.json()).error.code).toBe("NOT_FOUND");
  });

  it("uses the shared invalid input response for malformed request IDs", async () => {
    const response = await getRequestDetails(
      createSignedInRequest("http://localhost"),
      {
        params: Promise.resolve({ id: "invalid" }),
      },
    );

    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("INVALID_INPUT");
  });

  it("returns six seeded providers", async () => {
    const response = getProviders(
      createSignedInRequest("http://localhost/api/providers"),
    );
    const body = await response.json();

    expect(body.items).toHaveLength(6);
  });

  it("rejects signed-out requests", async () => {
    const response = getRequests(
      new NextRequest("http://localhost/api/requests"),
    );

    expect(response.status).toBe(401);
    expect((await response.json()).error.code).toBe("UNAUTHORIZED");
  });
});
