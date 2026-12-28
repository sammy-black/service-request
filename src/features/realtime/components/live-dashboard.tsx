"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { Provider } from "@/features/requests/types";
import { useRealtime } from "@/features/realtime/components/realtime-provider";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

const LiveMap = dynamic(
  () =>
    import("@/features/realtime/components/live-map").then(
      (module) => module.LiveMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] animate-pulse rounded-xl bg-(--surface) sm:h-[440px]" />
    ),
  },
);

const connectionLabels = {
  connected: "Connected",
  reconnecting: "Reconnecting",
  disconnected: "Disconnected",
} as const;

const providerAge = (timestamp: string, now: number) => {
  const seconds = Math.max(
    0,
    Math.floor((now - new Date(timestamp).getTime()) / 1000),
  );
  return seconds < 60 ? `${seconds}s ago` : `${Math.floor(seconds / 60)}m ago`;
};

export function LiveDashboard() {
  const { connectionState } = useRealtime();
  const [now, setNow] = useState(() => Date.now());
  const providersQuery = useQuery({
    queryKey: queryKeys.providers,
    queryFn: () => apiRequest<{ items: Provider[] }>("/api/providers"),
  });
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const providers = providersQuery.data?.items ?? [];
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">Live Map</h1>
          <p className="mt-1 text-sm text-(--muted)">
            Provider positions and connection health
          </p>
        </div>
        <p
          aria-live="polite"
          className="rounded-full border border-(--border) bg-(--surface) px-3 py-2 text-sm font-medium"
        >
          <span
            aria-hidden="true"
            className={`mr-2 inline-block size-2 rounded-full ${connectionState === "connected" ? "bg-emerald-600" : connectionState === "reconnecting" ? "bg-amber-600" : "bg-slate-500"}`}
          />
          {connectionLabels[connectionState]}
        </p>
      </div>

      {providersQuery.isError ? (
        <Alert>
          <p>Provider locations could not be loaded.</p>
          <Button
            className="mt-3"
            onClick={() => void providersQuery.refetch()}
            type="button"
            variant="outline"
          >
            Retry
          </Button>
        </Alert>
      ) : providersQuery.isPending ? (
        <div
          aria-label="Loading provider locations"
          className="h-48 animate-pulse rounded-xl bg-(--surface)"
        />
      ) : providers.length === 0 ? (
        <Alert>No provider locations are available.</Alert>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(18rem,0.8fr)]">
          <LiveMap providers={providers} />
          <section
            aria-label="Providers"
            className="rounded-xl border border-(--border) bg-(--surface) p-4"
          >
            <h2 className="mb-3 text-lg font-semibold">
              Providers{" "}
              <span className="text-sm font-normal text-(--muted)">
                ({providers.length})
              </span>
            </h2>
            <ul className="divide-y divide-(--border)">
              {providers.map((provider) => {
                const stale =
                  now - new Date(provider.lastLocationAt).getTime() > 15_000;
                return (
                  <li
                    className="flex items-center justify-between gap-3 py-3 first:pt-0"
                    key={provider.id}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{provider.name}</p>
                      <p className="text-xs text-(--muted)">
                        {provider.id} ·{" "}
                        {providerAge(provider.lastLocationAt, now)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${stale ? "border-amber-600 text-amber-800 dark:text-amber-300" : "border-(--border)"}`}
                    >
                      {stale
                        ? `${provider.status} · stale location`
                        : provider.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
