import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RequestStatusChart } from "@/features/requests/components/request-status-chart";

describe("request status chart", () => {
  it("describes the full request status counts accessibly", () => {
    render(
      <RequestStatusChart
        counts={{ pending: 12, accepted: 8, completed: 9, cancelled: 7 }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Requests by status" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Pending: 12, Accepted: 8, Completed: 9, Cancelled: 7",
      }),
    ).toBeInTheDocument();
  });
});
