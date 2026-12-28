"use client";

import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Maximize2, Minimize2, Search } from "lucide-react";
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
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { RequestQuickView } from "@/features/requests/request-quick-view";
import {
  REQUEST_STATUSES,
  type Provider,
  type RequestListResult,
  type RequestRecord,
  type RequestStatus,
} from "@/features/requests/types";
import type { RequestListQuery } from "@/lib/schemas";
import { StatusBadge } from "@/features/requests/status-badge";

const requestTableFeatures = tableFeatures({});
const requestColumnHelper = createColumnHelper<
  typeof requestTableFeatures,
  RequestRecord
>();
const emptyRequests: RequestRecord[] = [];

const statusLabels: Record<RequestStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
};

const formatDate = (value: string) =>
  format(new Date(value), "MMM d, yyyy 'at' h:mm a");

export function RequestsDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serializedParams = searchParams.toString();
  const params = useMemo(
    () => new URLSearchParams(serializedParams),
    [serializedParams],
  );
  const tableSectionRef = useRef<HTMLElement | null>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const search = params.get("search") ?? "";
  const rawStatus = params.get("status");
  const status = REQUEST_STATUSES.find((item) => item === rawStatus);
  const rawSort = params.get("sort");
  const sort = [
    "id",
    "customerName",
    "status",
    "createdAt",
    "updatedAt",
  ].includes(rawSort ?? "")
    ? (rawSort as RequestListQuery["sort"])
    : "createdAt";
  const order = params.get("order") === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number(params.get("page") ?? "1") || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number(params.get("pageSize") ?? "10") || 10),
  );
  const listQuery: RequestListQuery = {
    search,
    status,
    sort,
    order,
    page,
    pageSize,
  };
  const requestsQuery = useQuery({
    queryKey: queryKeys.requestList(listQuery),
    queryFn: () => {
      const query = new URLSearchParams();
      for (const [key, value] of Object.entries(listQuery)) {
        if (value !== undefined && value !== "") query.set(key, String(value));
      }
      return apiRequest<RequestListResult>(`/api/requests?${query}`);
    },
  });
  const providersQuery = useQuery({
    queryKey: queryKeys.providers,
    queryFn: () => apiRequest<{ items: Provider[] }>("/api/providers"),
  });
  const providerNames = useMemo(
    () =>
      new Map(
        (providersQuery.data?.items ?? []).map((provider) => [
          provider.id,
          provider.name,
        ]),
      ),
    [providersQuery.data],
  );

  const updateParams = (values: Record<string, string | undefined>) => {
    const nextParams = new URLSearchParams(serializedParams);
    for (const [key, value] of Object.entries(values)) {
      if (value) nextParams.set(key, value);
      else nextParams.delete(key);
    }
    router.replace(nextParams.size ? `/?${nextParams}` : "/", {
      scroll: false,
    });
  };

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
            <RequestQuickView
              providerName={
                row.original.providerId
                  ? providerNames.get(row.original.providerId)
                  : undefined
              }
              request={row.original}
            />
          ),
        }),
      ]),
    [providerNames],
  );
  const table = useTable({
    features: requestTableFeatures,
    data: requestsQuery.data?.items ?? emptyRequests,
    columns,
  });
  const statusCounts = requestsQuery.data?.statusCounts;
  const summaryStatuses: RequestStatus[] = [
    "pending",
    "accepted",
    "completed",
    "cancelled",
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-(--accent)">
            REQUEST OPERATIONS
          </p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">
            Service requests
          </h1>
          <p className="mt-2 text-sm text-(--muted)">
            Monitor request status and review active service activity.
          </p>
        </div>
        <p className="text-sm text-(--muted)">
          {requestsQuery.data
            ? `${requestsQuery.data.page.totalItems} requests`
            : "Loading requests…"}
        </p>
      </div>

      <section
        aria-label="Request totals"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {summaryStatuses.map((item) => (
          <button
            aria-pressed={status === item}
            className={`rounded-xl border bg-(--surface) p-4 text-left transition-colors outline-none hover:border-(--accent) focus-visible:ring-2 focus-visible:ring-(--accent) ${status === item ? "border-(--accent)" : "border-(--border)"}`}
            key={item}
            onClick={() =>
              updateParams({
                status: status === item ? undefined : item,
                page: undefined,
              })
            }
            type="button"
          >
            <span className="text-sm text-(--muted)">{statusLabels[item]}</span>
            <span className="mt-2 block text-2xl font-semibold tabular-nums">
              {requestsQuery.isPending ? "—" : (statusCounts?.[item] ?? 0)}
            </span>
          </button>
        ))}
      </section>

      <section
        className={`bg-(--surface) ${isFullscreen ? "h-screen w-screen overflow-auto rounded-none border-0" : "mt-6 overflow-hidden rounded-xl border border-(--border)"}`}
        ref={tableSectionRef}
      >
        <div className="flex flex-col gap-3 border-b border-(--border) p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">All requests</h2>
            <p className="mt-1 text-xs text-(--muted)">
              Filter and sort the request queue.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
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
                    updateParams({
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
                updateParams({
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
                {summaryStatuses.map((item) => (
                  <SelectItem key={item} value={item}>
                    {statusLabels[item]}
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
          </div>
        </div>

        {requestsQuery.isError ? (
          <div className="p-5">
            <Alert variant="destructive">
              Could not load requests. Check your connection and retry.
            </Alert>
            <Button
              className="mt-3"
              onClick={() => void requestsQuery.refetch()}
              type="button"
              variant="outline"
            >
              Retry
            </Button>
          </div>
        ) : requestsQuery.isPending ? (
          <div aria-live="polite" className="p-6 text-sm text-(--muted)">
            Loading requests…
          </div>
        ) : requestsQuery.data.items.length === 0 ? (
          <div className="p-8 text-center">
            <h3 className="font-medium">No requests found</h3>
            <p className="mt-1 text-sm text-(--muted)">
              Try a different search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left text-sm">
              <thead className="bg-(--background) text-xs tracking-wide text-(--muted) uppercase">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        className="px-4 py-3 font-semibold"
                        key={header.id}
                        scope="col"
                      >
                        {header.isPlaceholder ? null : [
                            "id",
                            "customerName",
                            "status",
                            "createdAt",
                            "updatedAt",
                          ].includes(header.column.id) ? (
                          <button
                            aria-label={`Sort by ${String(header.column.columnDef.header)}`}
                            className="rounded-sm outline-none hover:text-(--foreground) focus-visible:ring-2 focus-visible:ring-(--accent)"
                            onClick={() => {
                              const nextOrder =
                                sort === header.column.id && order === "asc"
                                  ? "desc"
                                  : "asc";
                              updateParams({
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
        <div className="flex flex-col gap-3 border-t border-(--border) px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-(--muted)">
            <span id="page-size-label">Rows per page</span>
            <Select
              onValueChange={(value) =>
                updateParams({ pageSize: value ?? "10", page: undefined })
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
              Page {requestsQuery.data?.page.current ?? page} of{" "}
              {Math.max(requestsQuery.data?.page.totalPages ?? 0, 1)}
            </p>
            <Button
              disabled={page <= 1}
              onClick={() => updateParams({ page: String(page - 1) })}
              type="button"
              variant="outline"
            >
              Previous
            </Button>
            <Button
              disabled={page >= (requestsQuery.data?.page.totalPages ?? 0)}
              onClick={() => updateParams({ page: String(page + 1) })}
              type="button"
              variant="outline"
            >
              Next
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
