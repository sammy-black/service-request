"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { RequestEvent } from "@/features/realtime/types";
import type {
  RequestListResult,
  RequestRecord,
} from "@/features/requests/types";
import type { Provider } from "@/features/providers/types";
import { applyEventToEntity } from "@/features/realtime/apply-event";
import {
  createRealtimeNotification,
  type RealtimeNotification,
} from "@/features/realtime/notifications";
import { queryKeys } from "@/lib/query-keys";
import { apiRequest } from "@/lib/api-client";
import { fetchProviders } from "@/features/providers/api";

export type ConnectionState = "connected" | "reconnecting" | "disconnected";

export const useLiveEvents = () => {
  const queryClient = useQueryClient();
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("reconnecting");
  const [notifications, setNotifications] = useState<RealtimeNotification[]>(
    [],
  );
  const seenEventIds = useRef(new Set<string>());
  const latestEventVersions = useRef(new Map<string, number>());
  const pendingEvents = useRef<RequestEvent[]>([]);

  useEffect(() => {
    let ready = false;
    const apply = (event: RequestEvent) => {
      const current =
        event.entityType === "provider"
          ? queryClient
              .getQueryData<{ items: Provider[] }>(queryKeys.providers)
              ?.items.find((item) => item.id === event.entityId)
          : (queryClient
              .getQueriesData<RequestListResult>({
                queryKey: queryKeys.requestLists,
              })
              .flatMap(([, data]) => data?.items ?? [])
              .find((item) => item.id === event.entityId) ??
            queryClient.getQueryData<RequestRecord>(
              queryKeys.requestDetail(event.entityId),
            ));
      const entityKey = `${event.entityType}:${event.entityId}`;
      const newestKnownVersion = Math.max(
        current?.version ?? 0,
        latestEventVersions.current.get(entityKey) ?? 0,
      );
      const isUnseenNewerEvent =
        !seenEventIds.current.has(event.eventId) &&
        event.version > newestKnownVersion;
      if (isUnseenNewerEvent) {
        latestEventVersions.current.set(entityKey, event.version);
        const notification = createRealtimeNotification(event);
        if (notification)
          setNotifications((currentNotifications) =>
            [notification, ...currentNotifications].slice(0, 20),
          );
      }
      const result =
        event.entityType === "provider"
          ? applyEventToEntity<Provider>(
              current as Provider | undefined,
              event,
              seenEventIds.current,
            )
          : applyEventToEntity<RequestRecord>(
              current as RequestRecord | undefined,
              event,
              seenEventIds.current,
            );
      seenEventIds.current = result.seenEventIds;
      if (!result.applied || !result.entity) return;
      if (event.entityType === "provider") {
        queryClient.setQueryData<{ items: Provider[] }>(
          queryKeys.providers,
          (cached) =>
            cached && {
              items: cached.items.map((item) =>
                item.id === event.entityId ? (result.entity as Provider) : item,
              ),
            },
        );
      } else {
        queryClient.setQueriesData<RequestListResult>(
          { queryKey: queryKeys.requestLists },
          (cached) =>
            cached && {
              ...cached,
              items: cached.items.map((item) =>
                item.id === event.entityId
                  ? (result.entity as RequestRecord)
                  : item,
              ),
            },
        );
        queryClient.setQueryData<RequestRecord>(
          queryKeys.requestDetail(event.entityId),
          result.entity as RequestRecord,
        );
        if ("status" in event.changes)
          void queryClient.invalidateQueries({
            queryKey: queryKeys.requestLists,
          });
      }
    };
    const source = new EventSource("/api/events");
    source.onopen = () => {
      setConnectionState("reconnecting");
      void Promise.all([
        queryClient.refetchQueries({
          queryKey: queryKeys.requestLists,
          type: "all",
        }),
        queryClient.fetchQuery({
          queryKey: queryKeys.requestList({
            search: "",
            sort: "createdAt",
            order: "desc",
            page: 1,
            pageSize: 10,
          }),
          queryFn: () => apiRequest<RequestListResult>("/api/requests"),
        }),
        queryClient.fetchQuery({
          queryKey: queryKeys.providers,
          queryFn: fetchProviders,
        }),
      ]).then(() => {
        ready = true;
        pendingEvents.current.splice(0).forEach(apply);
        setConnectionState("connected");
      });
    };
    source.onmessage = (message) => {
      try {
        const event = JSON.parse(message.data) as RequestEvent;
        if (ready) apply(event);
        else pendingEvents.current.push(event);
      } catch {
        setConnectionState("reconnecting");
      }
    };
    source.onerror = () => {
      ready = false;
      setConnectionState(
        source.readyState === EventSource.CLOSED
          ? "disconnected"
          : "reconnecting",
      );
    };
    return () => source.close();
  }, [queryClient]);

  return {
    connectionState,
    notifications,
    markAllRead: () =>
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, isRead: true })),
      ),
    markRead: (eventId: string) =>
      setNotifications((current) =>
        current.map((notification) =>
          notification.eventId === eventId
            ? { ...notification, isRead: true }
            : notification,
        ),
      ),
  };
};
