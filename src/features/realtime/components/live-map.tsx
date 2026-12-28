"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import type { Provider } from "@/features/requests/types";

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
        {providers.map((provider) => (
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
        ))}
      </MapContainer>
    </div>
  );
}
