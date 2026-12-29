"use client";

import { useMemo, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";
import type { Provider } from "@/features/requests/types";
import { clusterProviders } from "@/features/realtime/cluster-providers";

const markerColors = {
  available: "#16834b",
  busy: "#b66a08",
  offline: "#606875",
} as const;

export function LiveMap({ providers }: { providers: Provider[] }) {
  return (
    <div
      aria-label="Provider locations around Lagos"
      className="h-[360px] overflow-hidden rounded-xl border border-(--border) sm:h-[440px]"
    >
      <MapContainer
        center={[6.5244, 3.3792]}
        zoom={11}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ProviderMarkers providers={providers} />
      </MapContainer>
    </div>
  );
}

function ProviderMarkers({ providers }: { providers: Provider[] }) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const clusters = useMemo(
    () =>
      clusterProviders(
        providers,
        (location) => {
          const point = map.project([location.lat, location.lng], zoom);
          return { x: point.x, y: point.y };
        },
        48,
      ),
    [map, providers, zoom],
  );

  return clusters.map((cluster) => {
    if (cluster.providers.length === 1) {
      const provider = cluster.providers[0];
      return (
        <CircleMarker
          center={[provider.location.lat, provider.location.lng]}
          color={markerColors[provider.status]}
          fillColor={markerColors[provider.status]}
          fillOpacity={0.9}
          key={provider.id}
          radius={9}
          weight={2}
        >
          <Popup>
            <strong>{provider.name}</strong>
            <br />
            {provider.status}
          </Popup>
        </CircleMarker>
      );
    }

    return (
      <CircleMarker
        center={[cluster.center.lat, cluster.center.lng]}
        color="#3659d9"
        eventHandlers={{
          click: () =>
            map.setView(
              [cluster.center.lat, cluster.center.lng],
              Math.min(map.getZoom() + 2, 18),
            ),
        }}
        fillColor="#3659d9"
        fillOpacity={0.95}
        key={cluster.providers.map((provider) => provider.id).join("-")}
        radius={Math.min(18, 9 + cluster.providers.length)}
        weight={2}
      >
        <Tooltip
          className="provider-cluster-label"
          direction="center"
          permanent
        >
          {cluster.providers.length}
        </Tooltip>
        <Popup>
          <strong>{cluster.providers.length} providers</strong>
          <ul>
            {cluster.providers.map((provider) => (
              <li key={provider.id}>
                {provider.name} · {provider.status}
              </li>
            ))}
          </ul>
          <span>Select the cluster to zoom in.</span>
        </Popup>
      </CircleMarker>
    );
  });
}
