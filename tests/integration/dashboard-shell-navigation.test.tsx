import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DashboardShell } from "@/features/requests/components/dashboard-shell";

const { usePathnameMock } = vi.hoisted(() => ({ usePathnameMock: vi.fn() }));

vi.mock("next/navigation", () => ({ usePathname: usePathnameMock }));
vi.mock("@/features/requests/components/theme-toggle", () => ({
  ThemeToggle: () => null,
}));
vi.mock("@/features/realtime/components/notification-bell", () => ({
  NotificationBell: () => null,
}));
vi.mock("@/features/realtime/components/realtime-provider", () => ({
  RealtimeProvider: ({ children }: { children: ReactNode }) => children,
}));

const user = {
  id: "user-admin",
  email: "kayode.ops@dispatchdesk.test",
  name: "Kayode Okafor",
  role: "admin" as const,
};

describe("DashboardShell navigation", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("marks Live Map active on the live route", () => {
    usePathnameMock.mockReturnValue("/live");
    render(
      <DashboardShell user={user}>
        <p>Live content</p>
      </DashboardShell>,
    );

    expect(screen.getByRole("link", { name: "Live Map" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("marks Overview active on the root route", () => {
    usePathnameMock.mockReturnValue("/");
    render(
      <DashboardShell user={user}>
        <p>Overview content</p>
      </DashboardShell>,
    );

    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Live Map" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("marks Requests active on the list and detail routes", () => {
    usePathnameMock.mockReturnValue("/requests/REQ-1001");
    render(
      <DashboardShell user={user}>
        <p>Request details</p>
      </DashboardShell>,
    );

    expect(screen.getByRole("link", { name: "Requests" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
