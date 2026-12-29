import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RequestTable } from "@/features/requests/components/request-table";

describe("request export action", () => {
  it("starts the CSV export and reports its pending state", async () => {
    let finishExport: (() => void) | undefined;
    const onExport = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishExport = resolve;
        }),
    );
    render(
      <RequestTable
        items={[]}
        isError={false}
        isPending={false}
        onExport={onExport}
        onParamsChange={() => undefined}
        onRetry={() => undefined}
        order="desc"
        page={1}
        pageSize={10}
        providerNames={new Map()}
        role="viewer"
        search=""
        sort="createdAt"
        status={undefined}
        totalPages={1}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));

    expect(onExport).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Exporting…" })).toBeDisabled();

    finishExport?.();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Export CSV" })).toBeEnabled(),
    );
  });
});
