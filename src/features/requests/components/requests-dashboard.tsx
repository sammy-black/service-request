"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { RequestTable } from "@/features/requests/components/request-table";
import { RequestStatusChart } from "@/features/requests/components/request-status-chart";
import { requestsToCsv } from "@/features/requests/export-csv";
import {
  REQUEST_STATUSES,
  type Provider,
  type RequestRecord,
  type RequestListResult,
  type RequestStatus,
} from "@/features/requests/types";
import type { RequestListQuery } from "@/lib/schemas";
import type { UserRole } from "@/features/requests/types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const statusLabels: Record<RequestStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function RequestsDashboard({
  role,
  showSummary = true,
  title = "Overview",
}: {
  role: UserRole;
  showSummary?: boolean;
  title?: string;
}) {
  const pathname = usePathname();
  const isOverview = pathname === "/";
  const router = useRouter();
  const searchParams = useSearchParams();
  const serializedParams = searchParams.toString();
  const params = useMemo(
    () => new URLSearchParams(serializedParams),
    [serializedParams],
  );
  const search = isOverview ? "" : (params.get("search") ?? "");
  const rawStatus = isOverview ? null : params.get("status");
  const status = REQUEST_STATUSES.find((item) => item === rawStatus);
  const rawSort = isOverview ? "createdAt" : params.get("sort");
  const sort = isOverview
    ? "createdAt"
    : ["id", "customerName", "status", "createdAt", "updatedAt"].includes(
          rawSort ?? "",
        )
      ? (rawSort as RequestListQuery["sort"])
      : "createdAt";
  const order = isOverview
    ? "desc"
    : params.get("order") === "asc"
      ? "asc"
      : "desc";
  const page = isOverview
    ? 1
    : Math.max(1, Number(params.get("page") ?? "1") || 1);
  const pageSize = isOverview
    ? 10
    : Math.min(100, Math.max(1, Number(params.get("pageSize") ?? "10") || 10));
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
    router.replace(nextParams.size ? `${pathname}?${nextParams}` : pathname, {
      scroll: false,
    });
  };

  const exportRequests = async () => {
    const exportedRequests: RequestRecord[] = [];
    let currentPage = 1;
    let totalPages = 1;

    do {
      const query = new URLSearchParams({
        sort,
        order,
        page: String(currentPage),
        pageSize: "100",
      });
      if (search) query.set("search", search);
      if (status) query.set("status", status);
      const result = await apiRequest<RequestListResult>(
        `/api/requests?${query}`,
      );
      exportedRequests.push(...result.items);
      totalPages = result.page.totalPages;
      currentPage += 1;
    } while (currentPage <= totalPages);

    const file = new Blob([requestsToCsv(exportedRequests, providerNames)], {
      type: "text/csv;charset=utf-8",
    });
    const fileUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = `service-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1_000);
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
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        <p className="text-sm text-(--muted)">
          {requestsQuery.data
            ? `${requestsQuery.data.page.totalItems} requests`
            : "Loading requests…"}
        </p>
      </div>

      {showSummary ? (
        <>
          <section
            aria-label="Request totals"
            className="grid grid-cols-2 gap-3 xl:grid-cols-4"
          >
            {summaryStatuses.map((item) => (
              <Link
                aria-label={`View ${statusLabels[item].toLowerCase()} requests`}
                className={`rounded-xl border bg-(--surface) p-4 text-left transition-colors outline-none hover:border-(--accent) focus-visible:ring-2 focus-visible:ring-(--accent) ${status === item ? "border-(--accent)" : "border-(--border)"}`}
                href={`/requests?status=${item}`}
                key={item}
              >
                <span className="text-sm text-(--muted)">
                  {statusLabels[item]}
                </span>
                <span className="mt-2 block text-2xl font-semibold tabular-nums">
                  {requestsQuery.isPending ? "—" : (statusCounts?.[item] ?? 0)}
                </span>
              </Link>
            ))}
          </section>
          {statusCounts ? <RequestStatusChart counts={statusCounts} /> : null}
        </>
      ) : null}

      <RequestTable
        items={requestsQuery.data?.items ?? []}
        isError={requestsQuery.isError}
        isPending={requestsQuery.isPending}
        onExport={exportRequests}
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
        showControls={!isOverview}
        title={isOverview ? "Latest requests" : "All requests"}
      />
    </div>
  );
}
