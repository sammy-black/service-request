import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST as cancelRequest } from "@/app/api/requests/[id]/cancel/route";
import { getRequestById } from "@/server/store";
import { createSignedInRequest } from "./request-helper";

const createCancelRequest = (id: string, role: "admin" | "viewer" = "admin") =>
  createSignedInRequest(`http://localhost/api/requests/${id}/cancel`, role, {
    origin: "http://localhost",
  });

describe("request cancellation route", () => {
  it("allows an admin to cancel a pending request", async () => {
    const response = await cancelRequest(createCancelRequest("REQ-1001"), {
      params: Promise.resolve({ id: "REQ-1001" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe("cancelled");
    expect(getRequestById("REQ-1001")?.version).toBe(2);
  });

  it("rejects cancellation by a viewer", async () => {
    const response = await cancelRequest(
      createCancelRequest("REQ-1002", "viewer"),
      { params: Promise.resolve({ id: "REQ-1002" }) },
    );

    expect(response.status).toBe(403);
  });

  it("rejects cancellation without a session", async () => {
    const response = await cancelRequest(
      new NextRequest("http://localhost/api/requests/REQ-1003/cancel", {
        method: "POST",
        headers: { origin: "http://localhost" },
      }),
      { params: Promise.resolve({ id: "REQ-1003" }) },
    );

    expect(response.status).toBe(401);
  });

  it("rejects cancellation of a non-pending request", async () => {
    const response = await cancelRequest(createCancelRequest("REQ-1013"), {
      params: Promise.resolve({ id: "REQ-1013" }),
    });

    expect(response.status).toBe(409);
  });
});
