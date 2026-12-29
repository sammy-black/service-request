"use client";

import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { format } from "date-fns";
import Link from "next/link";
import { Download, Eye, Maximize2, Minimize2, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RequestQuickView } from "@/features/requests/components/request-quick-view";
import { StatusBadge } from "@/features/requests/components/status-badge";
import { CancelRequestButton } from "@/features/requests/components/cancel-request-button";
import type { RequestRecord, RequestStatus } from "@/features/requests/types";
import type { UserRole } from "@/features/auth/types";
import type { RequestListQuery } from "@/features/requests/schemas";

const requestTableFeatures = tableFeatures({});
const requestColumnHelper = createColumnHelper<
  typeof requestTableFeatures,
  RequestRecord
>();
const sortableColumns = [
  "id",
  "customerName",
  "status",
  "createdAt",
  "updatedAt",
];
const statusLabels: Record<RequestStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
};
const formatDate = (value: string) =>
  format(new Date(value), "MMM d, yyyy 'at' h:mm a");

type RequestTableProps = {
  items: RequestRecord[];
  isError: boolean;
  isPending: boolean;
  onParamsChange: (values: Record<string, string | undefined>) => void;
  onExport: () => Promise<void>;
  onRetry: () => void;
  order: RequestListQuery["order"];
  page: number;
  pageSize: number;
  providerNames: Map<string, string>;
  role: UserRole;
  search: string;
  sort: RequestListQuery["sort"];
  status: RequestStatus | undefined;
  totalPages: number;
  showControls?: boolean;
  title?: string;
};

export function RequestTable({
  items,
  isError,
  isPending,
  onParamsChange,
  onExport,
  onRetry,
  order,
  page,
  pageSize,
  providerNames,
  role,
  search,
  sort,
  status,
  totalPages,
  showControls = true,
  title = "All requests",
}: RequestTableProps) {
  const tableSectionRef = useRef<HTMLElement | null>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quickViewRequest, setQuickViewRequest] =
    useState<RequestRecord | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);

  useEffect(
    () => () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    },
    [],
  );

  useEffect(() => {
    const updateFullscreenState = () => {
      setIsFullscreen(document.fullscreenElement === tableSectionRef.current);
    };
    document.addEventListener("fullscreenchange", updateFullscreenState);
    return () =>
      document.removeEventListener("fullscreenchange", updateFullscreenState);
  }, []);

  const toggleFullscreen = async () => {
    const tableSection = tableSectionRef.current;
    if (!tableSection) return;

    if (document.fullscreenElement === tableSection) {
      await document.exitFullscreen();
    } else {
      await tableSection.requestFullscreen();
    }
  };

  const columns = useMemo(
    () =>
      requestColumnHelper.columns([
        requestColumnHelper.accessor("id", {
          header: "Request ID",
          cell: ({ row }) => (
            <Link
              className="font-semibold text-(--accent) underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-(--accent)"
              href={`/requests/${row.original.id}`}
            >
              {row.original.id}
            </Link>
          ),
        }),
        requestColumnHelper.accessor("customerName", { header: "Customer" }),
        requestColumnHelper.accessor("providerId", {
          header: "Provider",
          cell: ({ row }) =>
            row.original.providerId
              ? (providerNames.get(row.original.providerId) ??
                row.original.providerId)
              : "Unassigned",
        }),
        requestColumnHelper.accessor("status", {
          header: "Status",
          cell: ({ row }) => <StatusBadge status={row.original.status} />,
        }),
        requestColumnHelper.accessor("createdAt", {
          header: "Created",
          cell: ({ row }) => formatDate(row.original.createdAt),
        }),
        requestColumnHelper.accessor("updatedAt", {
          header: "Updated",
          cell: ({ row }) => formatDate(row.original.updatedAt),
        }),
        requestColumnHelper.display({
          id: "actions",
          header: "Actions",
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <Button
                aria-label={`View ${row.original.id}`}
                className="min-h-9 gap-2 px-3"
                onClick={() => setQuickViewRequest(row.original)}
                type="button"
                variant="outline"
              >
                <Eye aria-hidden="true" className="size-4" />
                View
              </Button>
              {role === "admin" && row.original.status === "pending" ? (
                <CancelRequestButton
                  compact
                  request={row.original}
                  role={role}
                />
              ) : null}
            </div>
          ),
        }),
      ]),
    [providerNames, role],
  );
  const table = useTable({
    features: requestTableFeatures,
    data: items,
    columns,
  });

  return (
    <section
      className={`min-w-0 bg-(--surface) ${isFullscreen ? "h-screen w-screen overflow-auto rounded-none border-0" : "mt-6 w-full overflow-hidden rounded-xl border border-(--border)"}`}
      ref={tableSectionRef}
    >
      <div className="flex flex-col gap-3 border-b border-(--border) p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {showControls ? (
            <p className="mt-1 text-xs text-(--muted)">
              Filter and sort the request queue.
            </p>
          ) : null}
        </div>
        {showControls ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <div className="relative w-full sm:w-56 lg:w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--muted)"
              />
              <Input
                aria-label="Search requests"
                className="pl-9"
                defaultValue={search}
                key={search}
                onChange={(event) => {
                  const value = event.currentTarget.value.trim();
                  if (searchDebounceRef.current) {
                    clearTimeout(searchDebounceRef.current);
                  }
                  searchDebounceRef.current = setTimeout(() => {
                    onParamsChange({
                      search: value || undefined,
                      page: undefined,
                    });
                  }, 350);
                }}
                placeholder="Search requests"
                type="search"
              />
            </div>
            <Select
              onValueChange={(value) =>
                onParamsChange({
                  status: value && value !== "all" ? value : undefined,
                  page: undefined,
                })
              }
              value={status ?? "all"}
            >
              <SelectTrigger
                aria-label="Filter by status"
                className="w-full sm:w-44"
                id="status-filter"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              aria-label={
                isFullscreen ? "Exit fullscreen table" : "View table fullscreen"
              }
              className="size-11 min-h-11 shrink-0 px-0 [&_svg]:size-5 [&_svg]:shrink-0"
              onClick={() => void toggleFullscreen()}
              title={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
              type="button"
              variant="outline"
            >
              {isFullscreen ? (
                <Minimize2 aria-hidden="true" />
              ) : (
                <Maximize2 aria-hidden="true" />
              )}
            </Button>
            <Button
              className="gap-2"
              disabled={isExporting}
              onClick={() => {
                setExportFailed(false);
                setIsExporting(true);
                void onExport()
                  .catch(() => setExportFailed(true))
                  .finally(() => setIsExporting(false));
              }}
              type="button"
              variant="outline"
            >
              <Download aria-hidden="true" className="size-4" />
              {isExporting ? "Exporting…" : "Export CSV"}
            </Button>
          </div>
        ) : (
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-md px-3 text-sm font-medium text-(--accent) outline-none hover:bg-(--accent)/5 focus-visible:ring-2 focus-visible:ring-(--accent)"
            href="/requests"
          >
            View all requests
          </Link>
        )}
      </div>

      {exportFailed ? (
        <div className="m-4">
          <Alert variant="destructive">
            Could not export requests. Check your connection and try again.
          </Alert>
        </div>
      ) : null}

      {isError ? (
        <div className="p-5">
          <Alert variant="destructive">
            Could not load requests. Check your connection and retry.
          </Alert>
          <Button
            className="mt-3"
            onClick={onRetry}
            type="button"
            variant="outline"
          >
            Retry
          </Button>
        </div>
      ) : isPending ? (
        <div aria-live="polite" className="p-6 text-sm text-(--muted)">
          Loading requests…
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 text-center">
          <h3 className="font-medium">No requests found</h3>
          <p className="mt-1 text-sm text-(--muted)">
            {showControls
              ? "Try a different search or status filter."
              : "New requests will appear here."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-212.5 border-collapse text-left text-sm">
            <thead className="bg-(--background) text-xs tracking-wide text-(--muted) uppercase">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      className="px-4 py-3 font-semibold"
                      key={header.id}
                      scope="col"
                    >
                      {header.isPlaceholder ? null : showControls &&
                        sortableColumns.includes(header.column.id) ? (
                        <button
                          aria-label={`Sort by ${String(header.column.columnDef.header)}`}
                          className="rounded-sm outline-none hover:text-(--foreground) focus-visible:ring-2 focus-visible:ring-(--accent)"
                          onClick={() => {
                            const nextOrder =
                              sort === header.column.id && order === "asc"
                                ? "desc"
                                : "asc";
                            onParamsChange({
                              sort: header.column.id,
                              order: nextOrder,
                              page: undefined,
                            });
                          }}
                          type="button"
                        >
                          <table.FlexRender header={header} />
                          {sort === header.column.id
                            ? order === "asc"
                              ? " ↑"
                              : " ↓"
                            : ""}
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-(--border)">
              {table.getRowModel().rows.map((row) => (
                <tr className="hover:bg-(--background)" key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <td className="px-4 py-3.5" key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showControls ? (
        <div className="flex flex-col gap-3 border-t border-(--border) px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-(--muted)">
            <span id="page-size-label">Rows per page</span>
            <Select
              onValueChange={(value) =>
                onParamsChange({ pageSize: value ?? "10", page: undefined })
              }
              value={String(pageSize)}
            >
              <SelectTrigger
                aria-labelledby="page-size-label"
                className="min-h-9 w-20 px-2 text-(--foreground)"
                id="page-size"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 20, 35].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <p aria-live="polite" className="text-xs text-(--muted)">
              Page {page} of {Math.max(totalPages, 1)}
            </p>
            <Button
              disabled={page <= 1}
              onClick={() => onParamsChange({ page: String(page - 1) })}
              type="button"
              variant="outline"
            >
              Previous
            </Button>
            <Button
              disabled={page >= totalPages}
              onClick={() => onParamsChange({ page: String(page + 1) })}
              type="button"
              variant="outline"
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
      {quickViewRequest ? (
        <RequestQuickView
          onOpenChange={(open) => {
            if (!open) setQuickViewRequest(null);
          }}
          open
          providerName={
            quickViewRequest.providerId
              ? providerNames.get(quickViewRequest.providerId)
              : undefined
          }
          request={quickViewRequest}
        />
      ) : null}
    </section>
  );
}
