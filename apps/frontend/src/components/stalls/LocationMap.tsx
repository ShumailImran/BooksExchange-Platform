"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// High-definition on-brand map pin icon (avoids broken Leaflet PNG asset issues in Next.js)
const stallPinIcon = L.divIcon({
  className: "stall-pin-icon",
  html: `
    <div style="
      position: relative;
      width: 32px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        background: #A6362A;
        width: 30px;
        height: 30px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2.5px solid #F1EBDC;
        box-shadow: 0 4px 10px rgba(38,42,34,0.35);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 10px;
          height: 10px;
          background: #F1EBDC;
          border-radius: 50%;
          transform: rotate(45deg);
        "></div>
      </div>
    </div>
  `,
  iconSize: [32, 38],
  iconAnchor: [16, 38],
  popupAnchor: [0, -38],
});

interface LocationMapProps {
  lat: number;
  lng: number;
  onLocationSelect: (lat: number, lng: number) => void;
}

export default function LocationMap({ lat, lng, onLocationSelect }: LocationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onLocationSelectRef = useRef(onLocationSelect);
  onLocationSelectRef.current = onLocationSelect;

  useEffect(() => {
    if (!containerRef.current) return;

    // Prevent "Map container is already initialized" error across React Strict Mode double-mounts
    if ((containerRef.current as any)._leaflet_id) {
      delete (containerRef.current as any)._leaflet_id;
    }

    const defaultLat = lat || 40.7128;
    const defaultLng = lng || -74.006;
    const initialZoom = lat && lng ? 15 : 12;

    const map = L.map(containerRef.current, {
      center: [defaultLat, defaultLng],
      zoom: initialZoom,
      scrollWheelZoom: true,
      attributionControl: false,
    });

    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    if (lat && lng) {
      markerRef.current = L.marker([lat, lng], { icon: stallPinIcon }).addTo(map);
    }

    map.on("click", (e: L.LeafletMouseEvent) => {
      onLocationSelectRef.current(e.latlng.lat, e.latlng.lng);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []); // Initialize once on mount

  // Sync marker position and map center when lat/lng change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (lat && lng) {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], { icon: stallPinIcon }).addTo(map);
      }
      map.flyTo([lat, lng], Math.max(map.getZoom(), 15), { duration: 0.8 });
    } else {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
    }
  }, [lat, lng]);

  return (
    <div className="w-full h-full relative rounded overflow-hidden border border-paper-line z-0">
      <div ref={containerRef} className="w-full h-full min-h-[280px]" />
      
      {/* Click-to-pin hint badge */}
      <div className="absolute bottom-2 left-2 z-[400] bg-paper-card/90 backdrop-blur-sm border border-paper-line px-2.5 py-1 rounded text-[11px] font-mono text-ink-soft shadow-xs pointer-events-none">
        📍 Click anywhere on the map to place or adjust stall pin
      </div>
    </div>
  );
}
