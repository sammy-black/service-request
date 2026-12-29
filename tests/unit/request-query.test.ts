import { describe, expect, it } from "vitest";
import { requestListQuerySchema } from "@/features/requests/schemas";

describe("requestListQuerySchema", () => {
  it("applies list defaults", () => {
    expect(requestListQuerySchema.parse({})).toEqual({
      search: "",
      sort: "createdAt",
      order: "desc",
      page: 1,
      pageSize: 10,
    });
  });

  it("rejects unsupported statuses and invalid page values", () => {
    expect(requestListQuerySchema.safeParse({ status: "queued" }).success).toBe(
      false,
    );
    expect(requestListQuerySchema.safeParse({ page: "0" }).success).toBe(false);
    expect(requestListQuerySchema.safeParse({ pageSize: "101" }).success).toBe(
      false,
    );
  });
});
