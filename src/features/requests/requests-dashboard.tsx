"use client";

import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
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

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const formatDate = (value: string) => dateFormatter.format(new Date(value));

export function RequestsDashboard({ role }: { role: "admin" | "viewer" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serializedParams = searchParams.toString();
  const params = useMemo(
    () => new URLSearchParams(serializedParams),
    [serializedParams],
  );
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
  const [searchInput, setSearchInput] = useState({
    base: search,
    value: search,
  });
  const searchDraft = searchInput.base === search ? searchInput.value : search;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (searchDraft === search) return;
      const nextParams = new URLSearchParams(serializedParams);
      if (searchDraft.trim()) nextParams.set("search", searchDraft.trim());
      else nextParams.delete("search");
      nextParams.delete("page");
      router.replace(nextParams.size ? `/?${nextParams}` : "/", {
        scroll: false,
      });
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [router, search, searchDraft, serializedParams]);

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
            className={`rounded-xl border bg-(--surface) p-4 text-left shadow-sm transition-colors outline-none hover:border-(--accent) focus-visible:ring-2 focus-visible:ring-(--accent) ${status === item ? "border-(--accent)" : "border-(--border)"}`}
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

      <section className="mt-6 overflow-hidden rounded-xl border border-(--border) bg-(--surface) shadow-sm">
        <div className="flex flex-col gap-3 border-b border-(--border) p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">All requests</h2>
            <p className="mt-1 text-xs text-(--muted)">
              Search, filter, and sort the request queue.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="request-search">
              Search requests
            </label>
            <Input
              className="sm:w-64"
              id="request-search"
              onChange={(event) =>
                setSearchInput({ base: search, value: event.target.value })
              }
              placeholder="Search ID or customer"
              type="search"
              value={searchDraft}
            />
            <label className="sr-only" htmlFor="status-filter">
              Filter by status
            </label>
            <select
              className="min-h-11 rounded-md border border-(--border) bg-(--surface) px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
              id="status-filter"
              onChange={(event) =>
                updateParams({
                  status: event.target.value || undefined,
                  page: undefined,
                })
              }
              value={status ?? ""}
            >
              <option value="">All statuses</option>
              {summaryStatuses.map((item) => (
                <option key={item} value={item}>
                  {statusLabels[item]}
                </option>
              ))}
            </select>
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
                        {header.isPlaceholder ? null : header.column.id !==
                          "providerId" ? (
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
          <label
            className="flex items-center gap-2 text-xs text-(--muted)"
            htmlFor="page-size"
          >
            Rows per page
            <select
              className="min-h-9 rounded-md border border-(--border) bg-(--surface) px-2 text-sm text-(--foreground) outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
              id="page-size"
              onChange={(event) =>
                updateParams({ pageSize: event.target.value, page: undefined })
              }
              value={pageSize}
            >
              {[10, 20, 35].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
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
      <p className="mt-3 text-xs text-(--muted)">
        {role === "admin"
          ? "You can cancel pending requests from the detail page."
          : "Viewer access is read-only."}
      </p>
    </div>
  );
}
