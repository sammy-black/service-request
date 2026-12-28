import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { RequestsDashboard } from "@/features/requests/components/requests-dashboard";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const pendingRequest = {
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

const requestList = {
  items: [pendingRequest],
  page: { current: 1, pageSize: 10, totalItems: 1, totalPages: 1 },
  statusCounts: { pending: 1, accepted: 0, completed: 0, cancelled: 0 },
};

const response = (body: unknown) =>
  ({ ok: true, status: 200, json: async () => body }) as Response;

function setupDashboard(role: "admin" | "viewer") {
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, options?: RequestInit) => {
      if (String(input).includes("/api/providers")) {
        return response({ items: [] });
      }
      if (String(input).includes("/cancel") && options?.method === "POST") {
        return response({ ...pendingRequest, status: "cancelled" });
      }
      return response(requestList);
    },
  );
  vi.stubGlobal("fetch", fetchMock);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RequestsDashboard role={role} />
    </QueryClientProvider>,
  );
  return { fetchMock, queryClient };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("request row actions", () => {
  it("shows admin cancellation after confirmation for a pending request", async () => {
    const { fetchMock, queryClient } = setupDashboard("admin");

    fireEvent.click(
      await screen.findByRole("button", { name: "Cancel REQ-1001" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Cancel this request?" }),
    ).toBeInTheDocument();
    expect(
      fetchMock.mock.calls.some(([, options]) => options?.method === "POST"),
    ).toBe(false);

    fireEvent.click(
      screen.getByRole("button", { name: "Confirm cancellation" }),
    );
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(([, options]) => options?.method === "POST"),
      ).toBe(true),
    );

    queryClient.clear();
  });

  it("does not show cancellation to viewers", async () => {
    const { queryClient } = setupDashboard("viewer");

    expect(
      await screen.findByRole("link", { name: "REQ-1001" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Cancel REQ-1001" }),
    ).not.toBeInTheDocument();

    queryClient.clear();
  });

  it("uses the shared dialog to request confirmation", async () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmationDialog
        confirmLabel="Sign out"
        description="You will be signed out."
        onConfirm={onConfirm}
        title="Sign out?"
        trigger={<button type="button">Open sign out confirmation</button>}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Open sign out confirmation" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Sign out?" }),
    ).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce());
  });
});
