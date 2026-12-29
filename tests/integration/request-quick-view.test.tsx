import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RequestTable } from "@/features/requests/components/request-table";
import type { RequestRecord } from "@/features/requests/types";

const request: RequestRecord = {
  id: "REQ-1001",
  customerName: "Adaeze Nwosu",
  providerId: null,
  status: "pending",
  pickup: { lat: 6.5, lng: 3.3 },
  destination: { lat: 6.52, lng: 3.35 },
  createdAt: "2026-12-28T12:00:00.000Z",
  updatedAt: "2026-12-28T12:00:00.000Z",
  version: 1,
};

describe("request quick view", () => {
  it("stays open when refreshed request rows reorder", async () => {
    const secondRequest = {
      ...request,
      id: "REQ-1002",
      customerName: "Tunde Bello",
    };
    const props = {
      isError: false,
      isPending: false,
      onExport: async () => undefined,
      onParamsChange: () => undefined,
      onRetry: () => undefined,
      order: "desc" as const,
      page: 1,
      pageSize: 10,
      providerNames: new Map<string, string>(),
      role: "viewer" as const,
      search: "",
      sort: "createdAt" as const,
      status: undefined,
      totalPages: 1,
      showControls: false,
    };
    const { rerender } = render(
      <RequestTable {...props} items={[request, secondRequest]} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "View REQ-1001" }));

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText("Adaeze Nwosu", { selector: "dd" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open full details" }),
    ).toHaveAttribute("href", "/requests/REQ-1001");

    rerender(<RequestTable {...props} items={[secondRequest, request]} />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "REQ-1001" }),
    ).toBeInTheDocument();
  });
});
