import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RequestQuickView } from "@/features/requests/components/request-quick-view";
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
  it("opens the request details dialog from the table action", async () => {
    render(<RequestQuickView request={request} />);

    fireEvent.click(screen.getByRole("button", { name: "View REQ-1001" }));

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText("Adaeze Nwosu", { selector: "dd" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open full details" }),
    ).toHaveAttribute("href", "/requests/REQ-1001");
  });
});
