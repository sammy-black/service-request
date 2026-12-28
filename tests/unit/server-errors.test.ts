import { describe, expect, it } from "vitest";
import { errorResponse } from "@/server/errors";

describe("errorResponse", () => {
  it.each([
    ["INVALID_INPUT", 400],
    ["UNAUTHORIZED", 401],
    ["FORBIDDEN", 403],
    ["NOT_FOUND", 404],
    ["CONFLICT", 409],
  ] as const)("maps %s to HTTP %i", async (code, status) => {
    const response = errorResponse(code);
    const body = await response.json();

    expect(response.status).toBe(status);
    expect(body.error.code).toBe(code);
    expect(typeof body.error.message).toBe("string");
  });

  it("allows a route-specific message", async () => {
    const response = errorResponse("INVALID_INPUT", "Request ID is invalid.");

    expect((await response.json()).error.message).toBe(
      "Request ID is invalid.",
    );
  });
});
