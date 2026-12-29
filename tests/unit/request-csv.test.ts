import { describe, expect, it } from "vitest";
import { requestsToCsv } from "@/features/requests/export-csv";
import type { RequestRecord } from "@/features/requests/types";

const request: RequestRecord = {
  id: "REQ-1001",
  customerName: '=HYPERLINK("https://example.test")',
  providerId: "PRV-101",
  status: "accepted",
  pickup: { lat: -6.5, lng: 3.3 },
  destination: { lat: 6.52, lng: 3.35 },
  createdAt: "2026-12-28T12:00:00.000Z",
  updatedAt: "2026-12-28T12:05:00.000Z",
  version: 2,
};

describe("request CSV export", () => {
  it("quotes fields, includes provider names and protects formula-like values", () => {
    const csv = requestsToCsv([request], new Map([["PRV-101", "Ayo, Ojo"]]));

    expect(csv).toContain('"Request ID","Customer","Provider","Status"');
    expect(csv).toContain('"\'=HYPERLINK(""https://example.test"")"');
    expect(csv).toContain('"Ayo, Ojo"');
    expect(csv).toContain('"-6.5","3.3","6.52","3.35"');
  });
});
