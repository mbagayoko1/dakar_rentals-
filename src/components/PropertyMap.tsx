"use client";

import { useEffect, useRef } from "react";
import type { Property } from "@/data/properties";

interface PropertyMapProps {
  properties?: Property[];
  coordinates?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  hoveredId?: string | null;
}

export default function PropertyMap({
  properties,
  coordinates,
  zoom = 13,
  height = "600px",
  hoveredId = null,
}: PropertyMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  const hasToken = Boolean(process.env.NEXT_PUBLIC_MAPBOX_TOKEN);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token || !mapContainer.current) return;

    const init = async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mod = await import("mapbox-gl" as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapboxgl: any = mod.default ?? mod;
      mapboxgl.accessToken = token;

      if (!mapContainer.current) return;

      const center: [number, number] = coordinates
        ? [coordinates.lng, coordinates.lat]
        : [-17.48, 14.72];

      const map = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/light-v11",
        center,
        zoom,
      });

      mapRef.current = map;

      map.on("load", () => {
        if (properties) {
          properties.forEach((p: Property) => {
            const el = document.createElement("div");
            el.style.cssText = `
              width: 10px; height: 10px; border-radius: 50%;
              background: #0a1e3f; border: 2px solid #f5f1ea;
              cursor: pointer; transition: transform 0.2s ease;
            `;
            new mapboxgl.Marker({ element: el })
              .setLngLat([p.coordinates.lng, p.coordinates.lat])
              .addTo(map);
          });
        } else if (coordinates) {
          new mapboxgl.Marker({ color: "#0a1e3f" })
            .setLngLat([coordinates.lng, coordinates.lat])
            .addTo(map);
        }
      });
    };

    init();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!hasToken) {
    return (
      <div
        className="flex flex-col items-center justify-center"
        style={{
          height,
          backgroundColor: "var(--color-blue-mist)",
          borderRadius: "2px",
        }}
      >
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: "var(--color-blue-ink)" }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
              fill="#f5f1ea"
            />
          </svg>
        </div>
        <p
          className="text-xs text-center max-w-xs px-6"
          style={{
            fontFamily: "var(--font-mono)",
            color: "var(--color-blue-royal)",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          Carte — NEXT_PUBLIC_MAPBOX_TOKEN requis
        </p>
        {coordinates && (
          <p
            className="text-xs mt-2 opacity-60"
            style={{ color: "var(--color-blue-dusty)", fontFamily: "var(--font-mono)" }}
          >
            {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      ref={mapContainer}
      style={{ height, width: "100%", borderRadius: "2px" }}
    />
  );
}
