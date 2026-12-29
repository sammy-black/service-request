"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { queryKeys } from "@/lib/query-keys";
import type { Provider } from "@/features/providers/types";
import type { UserRole } from "@/features/auth/types";
import { CancelRequestButton } from "@/features/requests/components/cancel-request-button";
import { StatusBadge } from "@/features/requests/components/status-badge";
import { fetchProviders } from "@/features/providers/api";
import { fetchRequest } from "@/features/requests/api";

const DetailValue = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-lg border border-(--border) p-4">
    <dt className="text-xs font-medium tracking-wide text-(--muted) uppercase">
      {label}
    </dt>
    <dd className="mt-2 text-sm font-medium">{children}</dd>
  </div>
);

export function RequestDetails({ id, role }: { id: string; role: UserRole }) {
  const requestQuery = useQuery({
    queryKey: queryKeys.requestDetail(id),
    queryFn: () => fetchRequest(id),
  });
  const providersQuery = useQuery({
    queryKey: queryKeys.providers,
    queryFn: fetchProviders,
  });

  if (requestQuery.isPending) {
    return (
      <p
        aria-live="polite"
        className="rounded-xl border border-(--border) bg-(--surface) p-6 text-sm text-(--muted)"
      >
        Loading request details…
      </p>
    );
  }

  if (requestQuery.isError) {
    return (
      <div className="rounded-xl border border-(--border) bg-(--surface) p-6">
        <Alert variant="destructive">
          Could not load this request. Check your connection and retry.
        </Alert>
        <Button
          className="mt-3"
          onClick={() => void requestQuery.refetch()}
          type="button"
          variant="outline"
        >
          Retry
        </Button>
      </div>
    );
  }

  const request = requestQuery.data;
  const providerName = providersQuery.data?.items.find(
    (provider) => provider.id === request.providerId,
  )?.name;

  return (
    <div>
      <Link
        className="text-sm font-medium text-(--accent) underline-offset-4 hover:underline"
        href="/requests"
      >
        ← Back to requests
      </Link>
      <div className="mt-5 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-(--accent)">REQUEST DETAILS</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">
            {request.id}
          </h1>
          <p className="mt-2 text-sm text-(--muted)">
            Service request for {request.customerName}
          </p>
        </div>
        <CancelRequestButton request={request} role={role} />
      </div>

      <section
        aria-label="Request information"
        className="rounded-xl border border-(--border) bg-(--surface) p-4 sm:p-6"
      >
        <h2 className="text-lg font-semibold">Request information</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <DetailValue label="Status">
            <StatusBadge status={request.status} />
          </DetailValue>
          <DetailValue label="Customer">{request.customerName}</DetailValue>
          <DetailValue label="Provider">
            {providerName ?? request.providerId ?? "Unassigned"}
          </DetailValue>
          <DetailValue label="Pickup coordinates">
            {request.pickup.lat.toFixed(5)}, {request.pickup.lng.toFixed(5)}
          </DetailValue>
          <DetailValue label="Destination coordinates">
            {request.destination.lat.toFixed(5)},{" "}
            {request.destination.lng.toFixed(5)}
          </DetailValue>
          <DetailValue label="Record version">{request.version}</DetailValue>
          <DetailValue label="Created">
            {format(
              new Date(request.createdAt),
              "EEEE, MMM d, yyyy 'at' h:mm a",
            )}
          </DetailValue>
          <DetailValue label="Last updated">
            {format(
              new Date(request.updatedAt),
              "EEEE, MMM d, yyyy 'at' h:mm a",
            )}
          </DetailValue>
        </dl>
      </section>
      {providersQuery.isError ? (
        <p className="mt-3 text-sm text-(--muted)">
          Provider names are temporarily unavailable.
        </p>
      ) : null}
    </div>
  );
}
