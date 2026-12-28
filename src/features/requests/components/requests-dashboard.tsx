"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { RequestTable } from "@/features/requests/components/request-table";
import {
  REQUEST_STATUSES,
  type Provider,
  type RequestListResult,
  type RequestStatus,
} from "@/features/requests/types";
import type { RequestListQuery } from "@/lib/schemas";
import type { UserRole } from "@/features/requests/types";
import { useRouter, useSearchParams } from "next/navigation";

const statusLabels: Record<RequestStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function RequestsDashboard({ role }: { role: UserRole }) {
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

      <RequestTable
        items={requestsQuery.data?.items ?? []}
        isError={requestsQuery.isError}
        isPending={requestsQuery.isPending}
        onParamsChange={updateParams}
        onRetry={() => void requestsQuery.refetch()}
        order={order}
        page={requestsQuery.data?.page.current ?? page}
        pageSize={pageSize}
        providerNames={providerNames}
        role={role}
        search={search}
        sort={sort}
        status={status}
        totalPages={requestsQuery.data?.page.totalPages ?? 0}
      />
    </div>
  );
}
