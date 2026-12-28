import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST as cancelRequest } from "@/app/api/requests/[id]/cancel/route";
import { GET as getSession } from "@/app/api/auth/me/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { getSessionCookieName } from "@/server/session";
import { createSignedInRequest } from "./request-helper";

const origin = "http://localhost";

const loginRequest = (email: string, password: string) =>
  new NextRequest(`${origin}/api/auth/login`, {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

const cancelRequestFor = (id: string, role?: "admin" | "viewer") =>
  cancelRequest(
    createSignedInRequest(`${origin}/api/requests/${id}/cancel`, role, {
      origin,
    }),
    { params: Promise.resolve({ id }) },
  );

describe("authentication routes", () => {
  it("creates an HttpOnly session for a seeded admin and can sign out", async () => {
    const response = await login(
      loginRequest("kayode.ops@dispatchdesk.test", "Dispatch#Admin26"),
    );
    const body = await response.json();
    const sessionId = response.cookies.get(getSessionCookieName())?.value;

    expect(response.status).toBe(200);
    expect(body.user).toEqual({
      id: "USR-001",
      name: "Kayode Okafor",
      email: "kayode.ops@dispatchdesk.test",
      role: "admin",
    });
    expect(sessionId).toBeTruthy();
    expect(response.headers.get("set-cookie")?.toLowerCase()).toContain(
      "httponly",
    );

    const meRequest = new NextRequest(`${origin}/api/auth/me`, {
      headers: { cookie: `${getSessionCookieName()}=${sessionId}` },
    });
    expect((await getSession(meRequest)).status).toBe(200);

    const logoutResponse = logout(
      new NextRequest(`${origin}/api/auth/logout`, {
        method: "POST",
        headers: { origin, cookie: `${getSessionCookieName()}=${sessionId}` },
      }),
    );
    expect(logoutResponse.status).toBe(204);
    expect(logoutResponse.cookies.get(getSessionCookieName())?.value).toBe("");
    expect((await getSession(meRequest)).status).toBe(401);
  });

  it("rejects invalid credentials, malformed input, and cross-origin posts", async () => {
    const invalidCredentials = await login(
      loginRequest("kayode.ops@dispatchdesk.test", "wrong-password"),
    );
    const invalidInput = await login(
      new NextRequest(`${origin}/api/auth/login`, {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify({ email: "bad-email", password: "" }),
      }),
    );
    const invalidOrigin = await login(
      new NextRequest(`${origin}/api/auth/login`, {
        method: "POST",
        headers: {
          origin: "http://other.test",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          email: "kayode.ops@dispatchdesk.test",
          password: "Dispatch#Admin26",
        }),
      }),
    );

    expect(invalidCredentials.status).toBe(401);
    expect((await invalidCredentials.json()).error.code).toBe("UNAUTHORIZED");
    expect(invalidInput.status).toBe(400);
    expect((await invalidInput.json()).error.code).toBe("INVALID_INPUT");
    expect(invalidOrigin.status).toBe(403);
  });
});

describe("request cancellation authorization", () => {
  it("allows admins to cancel pending requests", async () => {
    const response = await cancelRequestFor("REQ-1001", "admin");
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe("cancelled");
    expect(body.version).toBe(2);
  });

  it("rejects viewer, signed-out, missing, and non-pending cancellations", async () => {
    const viewerResponse = await cancelRequestFor("REQ-1002", "viewer");
    const signedOutResponse = await cancelRequest(
      new NextRequest(`${origin}/api/requests/REQ-1003/cancel`, {
        method: "POST",
        headers: { origin },
      }),
      { params: Promise.resolve({ id: "REQ-1003" }) },
    );
    const missingResponse = await cancelRequestFor("REQ-9999", "admin");
    const nonPendingResponse = await cancelRequestFor("REQ-1013", "admin");

    expect(viewerResponse.status).toBe(403);
    expect((await viewerResponse.json()).error.code).toBe("FORBIDDEN");
    expect(signedOutResponse.status).toBe(401);
    expect((await signedOutResponse.json()).error.code).toBe("UNAUTHORIZED");
    expect(missingResponse.status).toBe(404);
    expect((await missingResponse.json()).error.code).toBe("NOT_FOUND");
    expect(nonPendingResponse.status).toBe(409);
    expect((await nonPendingResponse.json()).error.code).toBe("CONFLICT");
  });

  it("rejects cancellation requests with a missing origin", async () => {
    const response = await cancelRequest(
      createSignedInRequest(`${origin}/api/requests/REQ-1004/cancel`),
      { params: Promise.resolve({ id: "REQ-1004" }) },
    );

    expect(response.status).toBe(403);
  });
});
