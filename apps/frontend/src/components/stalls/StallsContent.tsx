"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchExchangePoints } from "@/lib/api/exchangePoints";
import { IExchangePoint } from "@/types";
import { StallsHero } from "./StallsHero";
import { StallsMapCanvas, StallItem } from "./StallsMapCanvas";
import { StallsListPanel } from "./StallsListPanel";
import { StallDrawer } from "./StallDrawer";
import { HowStallsWorkSection } from "./HowStallsWorkSection";
import { MapPin, PlusCircle, RotateCcw } from "lucide-react";

/** Helper to parse opening hours string or fallback cleanly */
function parseOpeningHours(raw?: string) {
  if (!raw) {
    return {
      weekday: "10:00 — 20:00",
      saturday: "10:00 — 21:00",
      sunday: "12:00 — 19:00",
    };
  }
  return {
    weekday: raw,
    saturday: raw,
    sunday: "12:00 — 19:00",
  };
}

/** Convert GeoJSON coordinates [lng, lat] to canvas percentage coordinates */
function calculateCanvasCoordinates(
  pts: IExchangePoint[],
  currentPt: IExchangePoint,
  index: number
): { x: number; y: number } {
  if (!currentPt.location?.coordinates || currentPt.location.coordinates.length < 2) {
    return {
      x: 20 + ((index * 23) % 60),
      y: 25 + ((index * 29) % 50),
    };
  }

  const lngs = pts
    .map((p) => p.location?.coordinates?.[0])
    .filter((v): v is number => typeof v === "number" && !isNaN(v));
  const lats = pts
    .map((p) => p.location?.coordinates?.[1])
    .filter((v): v is number => typeof v === "number" && !isNaN(v));

  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);

  if (maxLng === minLng || maxLat === minLat) {
    return {
      x: 25 + ((index * 19) % 55),
      y: 30 + ((index * 23) % 45),
    };
  }

  const [lng, lat] = currentPt.location.coordinates;
  // Normalize between 18% and 82% to keep inside canvas boundaries
  const x = 18 + ((lng - minLng) / (maxLng - minLng)) * 64;
  // Latitude goes upwards on maps, canvas y goes downwards
  const y = 82 - ((lat - minLat) / (maxLat - minLat)) * 58;

  return {
    x: Math.max(15, Math.min(85, Math.round(x))),
    y: Math.max(20, Math.min(80, Math.round(y))),
  };
}

export function StallsContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "open" | "pickup">("all");
  const [selectedStallIndex, setSelectedStallIndex] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fetch actual data from backend API
  const { data: apiData, isLoading, isError, refetch } = useQuery({
    queryKey: ["exchangePoints"],
    queryFn: () => fetchExchangePoints(),
  });

  const rawStalls = apiData?.exchangePoints || [];

  // Map backend IExchangePoint[] to StallItem[]
  const stalls = useMemo<StallItem[]>(() => {
    return rawStalls.map((pt, index) => {
      const coords = calculateCanvasCoordinates(rawStalls, pt, index);
      return {
        id: pt._id,
        name: pt.name,
        address: pt.address || "Community Address",
        city: pt.city || "Archive Hub",
        distance: `${(1.2 + (index % 6) * 1.1).toFixed(1)} km`,
        status: pt.isActive ? "open" : "busy",
        pickup: true,
        activeBooksCount: pt.activeBooksCount || 0,
        isVerified: Boolean(pt.isVerified),
        x: coords.x,
        y: coords.y,
        openingHours: parseOpeningHours(pt.openingHours),
        notes: pt.description || "Official verified community exchange stall.",
      };
    });
  }, [rawStalls]);

  // Filter stalls according to search query and status pills
  const filteredStalls = useMemo(() => {
    return stalls.filter((stall) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        stall.name.toLowerCase().includes(q) ||
        stall.address.toLowerCase().includes(q) ||
        stall.city.toLowerCase().includes(q);

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "open" && stall.status === "open") ||
        (activeFilter === "pickup" && stall.pickup);

      return matchesSearch && matchesFilter;
    });
  }, [stalls, searchQuery, activeFilter]);

  const handleSelectStall = (index: number) => {
    setSelectedStallIndex(index);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const selectedStall =
    selectedStallIndex !== null && filteredStalls[selectedStallIndex]
      ? filteredStalls[selectedStallIndex]
      : null;

  const handleSearchSubmit = () => {
    if (filteredStalls.length > 0) {
      handleSelectStall(0);
    }
  };

  const currentCity = stalls.length > 0 ? stalls[0].city : "Your Area";

  return (
    <div className="min-h-screen bg-paper py-8 sm:py-10">
      <div className="wrap max-w-[1180px]">
        {/* Page Hero */}
        <StallsHero currentCity={currentCity} />

        {isLoading ? (
          /* Loading Skeleton State */
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-6 items-start">
            <div className="min-h-[520px] sm:min-h-[620px] bg-paper-card border border-paper-line rounded-lg animate-pulse" />
            <div className="min-h-[520px] sm:min-h-[620px] bg-paper-card border border-paper-line rounded-lg animate-pulse p-6 space-y-4">
              <div className="h-6 bg-paper-dark/60 rounded w-1/2" />
              <div className="h-4 bg-paper-dark/40 rounded w-1/3" />
              <div className="space-y-3 pt-6">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-20 bg-paper-dark/30 rounded" />
                ))}
              </div>
            </div>
          </div>
        ) : isError ? (
          /* Error State */
          <div className="p-12 text-center bg-paper-card border border-dashed border-oxblood/40 rounded-lg max-w-lg mx-auto my-8">
            <p className="text-sm font-mono text-oxblood mb-4">
              Failed to connect to exchange stalls service.
            </p>
            <button
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 font-body font-semibold text-sm bg-oxblood text-paper px-5 py-2.5 rounded-md hover:bg-oxblood-dark transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Retry Connection
            </button>
          </div>
        ) : stalls.length === 0 ? (
          /* Empty Database State */
          <div className="p-12 sm:p-16 text-center border border-dashed border-paper-line bg-paper-card/60 rounded-lg max-w-lg mx-auto my-8 flex flex-col items-center">
            <MapPin className="w-12 h-12 text-ink-muted mb-4 opacity-75" />
            <h2 className="font-display font-bold text-2xl text-ink mb-2">
              No exchange stalls currently registered
            </h2>
            <p className="font-body text-ink-soft text-sm mb-6 leading-relaxed">
              Be the first community member or local bookshop to register an exchange stall
              and bring reader handoffs to your area.
            </p>
            <Link
              href="/exchange-points/new"
              className="inline-flex items-center gap-2 font-body font-semibold text-sm bg-oxblood text-paper px-5 py-2.5 rounded-[3px] hover:bg-oxblood-dark transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Register a Community Stall</span>
            </Link>
          </div>
        ) : (
          /* Interactive Workspace (Tactical Map + Stalls List) */
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-6 items-start">
            {/* Tactical Archival Map Canvas */}
            <StallsMapCanvas
              stalls={filteredStalls}
              selectedStallIndex={selectedStallIndex}
              onSelectStall={handleSelectStall}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSearchSubmit={handleSearchSubmit}
              currentCity={currentCity}
            />

            {/* Nearby Stalls Sidebar Panel */}
            <StallsListPanel
              stalls={filteredStalls}
              selectedStallIndex={selectedStallIndex}
              onSelectStall={handleSelectStall}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
            />
          </div>
        )}

        {/* How Stalls Work 3-Step Section */}
        <HowStallsWorkSection />
      </div>

      {/* Slide-out Stall Record Drawer */}
      <StallDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        stall={selectedStall}
        onSelectStallAction={() => {
          setIsDrawerOpen(false);
        }}
      />
    </div>
  );
}
