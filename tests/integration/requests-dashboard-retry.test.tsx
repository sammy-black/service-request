import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RequestsDashboard } from "@/features/requests/components/requests-dashboard";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const requestResult = {
  items: [
    {
      id: "REQ-1001",
      customerName: "Adaeze Nwosu",
      providerId: null,
      status: "pending",
      pickup: { lat: 6.5, lng: 3.3 },
      destination: { lat: 6.52, lng: 3.35 },
      createdAt: "2026-12-28T12:00:00.000Z",
      updatedAt: "2026-12-28T12:00:00.000Z",
      version: 1,
    },
  ],
  page: { current: 1, pageSize: 10, totalItems: 1, totalPages: 1 },
  statusCounts: { pending: 1, accepted: 0, completed: 0, cancelled: 0 },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("requests dashboard recovery", () => {
  it("recovers from a failed list request when retry is selected", async () => {
    let requestAttempts = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).includes("/api/providers")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ items: [] }),
        } as Response;
      }

      requestAttempts += 1;
      if (requestAttempts === 1) {
        return {
          ok: false,
          status: 503,
          json: async () => ({
            error: { message: "Temporarily unavailable." },
          }),
        } as Response;
      }

      return {
        ok: true,
        status: 200,
        json: async () => requestResult,
      } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <RequestsDashboard role="admin" />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText(/Could not load requests/),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await waitFor(() =>
      expect(
        screen.getByRole("link", { name: "REQ-1001" }),
      ).toBeInTheDocument(),
    );
    expect(requestAttempts).toBe(2);
    queryClient.clear();
  });
});
