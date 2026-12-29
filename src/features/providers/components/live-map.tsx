"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Crosshair, Minus, Plus } from "lucide-react";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";
import type { Provider } from "@/features/providers/types";
import { clusterProviders } from "@/features/providers/cluster-providers";
import { Button } from "@/components/ui/button";

const markerColors = {
  available: "#16834b",
  busy: "#b66a08",
  offline: "#606875",
} as const;

export function LiveMap({
  providers,
  selectedProvider,
  onSelectProvider,
}: {
  providers: Provider[];
  selectedProvider?: Provider;
  onSelectProvider: (providerId: string) => void;
}) {
  return (
    <div
      aria-label="Provider locations around Lagos"
      className="relative h-[360px] overflow-hidden rounded-xl border border-(--border) sm:h-[440px]"
    >
      <MapContainer
        center={[6.5244, 3.3792]}
        zoom={11}
        zoomControl={false}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewport selectedProvider={selectedProvider} />
        <ProviderMarkers
          onSelectProvider={onSelectProvider}
          providers={providers}
          selectedProviderId={selectedProvider?.id}
        />
        <MapControls selectedProvider={selectedProvider} />
      </MapContainer>
      <MapLegend />
    </div>
  );
}

function MapViewport({ selectedProvider }: { selectedProvider?: Provider }) {
  const map = useMap();
  const previousProviderId = useRef<string | null>(null);

  useEffect(() => {
    if (!selectedProvider || previousProviderId.current === selectedProvider.id)
      return;

    previousProviderId.current = selectedProvider.id;
    map.flyTo(
      [selectedProvider.location.lat, selectedProvider.location.lng],
      Math.max(map.getZoom(), 14),
      { duration: 0.5 },
    );
  }, [map, selectedProvider]);

  return null;
}

function ProviderMarkers({
  providers,
  selectedProviderId,
  onSelectProvider,
}: {
  providers: Provider[];
  selectedProviderId?: string;
  onSelectProvider: (providerId: string) => void;
}) {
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
          eventHandlers={{ click: () => onSelectProvider(provider.id) }}
          key={provider.id}
          radius={provider.id === selectedProviderId ? 11 : 9}
          weight={provider.id === selectedProviderId ? 4 : 2}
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

function MapControls({ selectedProvider }: { selectedProvider?: Provider }) {
  const map = useMap();

  const recenter = () => {
    const center = selectedProvider?.location ?? { lat: 6.5244, lng: 3.3792 };
    map.flyTo(
      [center.lat, center.lng],
      Math.max(map.getZoom(), selectedProvider ? 14 : 11),
      { duration: 0.5 },
    );
  };

  return (
    <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-1 rounded-xl border border-slate-300 bg-white p-1 shadow-lg">
      <Button
        aria-label="Recenter on selected provider"
        className="size-11 min-h-11 border-slate-400 bg-white px-0 text-slate-900 shadow-sm hover:bg-slate-100"
        onClick={recenter}
        type="button"
        variant="outline"
      >
        <Crosshair aria-hidden="true" className="size-5" strokeWidth={2.5} />
      </Button>
      <Button
        aria-label="Zoom in"
        className="size-11 min-h-11 border-slate-400 bg-white px-0 text-slate-900 shadow-sm hover:bg-slate-100"
        onClick={() => map.zoomIn()}
        type="button"
        variant="outline"
      >
        <Plus aria-hidden="true" className="size-5" strokeWidth={2.5} />
      </Button>
      <Button
        aria-label="Zoom out"
        className="size-11 min-h-11 border-slate-400 bg-white px-0 text-slate-900 shadow-sm hover:bg-slate-100"
        onClick={() => map.zoomOut()}
        type="button"
        variant="outline"
      >
        <Minus aria-hidden="true" className="size-5" strokeWidth={2.5} />
      </Button>
    </div>
  );
}

function MapLegend() {
  return (
    <section
      aria-label="Map legend"
      className="absolute bottom-3 left-3 z-[1000] rounded-xl border border-(--border) bg-(--surface)/95 p-3 shadow-md"
    >
      <h2 className="mb-2 text-xs font-semibold">Map legend</h2>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-[#16834b]"
          />
          Available
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-[#b66a08]"
          />
          Busy
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-[#606875]"
          />
          Offline
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-4 items-center justify-center rounded-full bg-[#3659d9] text-[9px] font-bold text-white"
          >
            3
          </span>
          Provider cluster
        </li>
      </ul>
    </section>
  );
}
