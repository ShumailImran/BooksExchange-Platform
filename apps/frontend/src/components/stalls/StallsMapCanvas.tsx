"use client";

import React, { useState } from "react";
import { Search, Locate, Plus, Minus } from "lucide-react";

export interface StallItem {
  id: string;
  name: string;
  address: string;
  city: string;
  distance: string;
  status: "open" | "busy" | "closed";
  pickup: boolean;
  activeBooksCount?: number;
  isVerified?: boolean;
  x: number; // percentage on canvas (10 - 90)
  y: number; // percentage on canvas (10 - 90)
  openingHours?: {
    weekday?: string;
    saturday?: string;
    sunday?: string;
  };
  notes?: string;
}

interface StallsMapCanvasProps {
  stalls: StallItem[];
  selectedStallIndex: number | null;
  onSelectStall: (index: number) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearchSubmit: () => void;
  currentCity?: string;
}

export function StallsMapCanvas({
  stalls,
  selectedStallIndex,
  onSelectStall,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  currentCity = "Lahore",
}: StallsMapCanvasProps) {
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const toggleZoom = () => {
    setZoomLevel((prev) => (prev === 1 ? 1.12 : 1));
  };

  const handleLocate = () => {
    setZoomLevel(1);
    if (stalls.length > 0) {
      onSelectStall(0);
    }
  };

  return (
    <div
      aria-label="Exchange stall map"
      className="relative h-[540px] sm:h-[620px] lg:h-[650px] w-full border border-paper-line rounded-lg bg-[#DDD5BD] shadow-tactile overflow-hidden"
    >
      {/* Top Map Floating Toolbar (Top-Left Search & Top-Right Tools) */}
      <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-3 pointer-events-auto">
        {/* Map Search Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="flex w-[260px] sm:w-[320px] shadow-[0_4px_14px_rgba(38,42,34,0.1)] rounded-[3px] overflow-hidden"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search a stall or area..."
            className="w-full h-11 px-3.5 bg-paper/95 text-ink font-body text-sm border border-r-0 border-paper-line focus:outline-none focus:bg-paper"
          />
          <button
            type="submit"
            className="w-11 h-11 bg-paper-card hover:bg-paper-dark/80 text-ink-soft hover:text-ink border border-paper-line flex items-center justify-center transition-colors shrink-0"
            aria-label="Search map"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Map Tool Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLocate}
            className="w-11 h-11 border border-paper-line rounded-[3px] bg-paper/95 hover:bg-paper text-ink shadow-[0_4px_14px_rgba(38,42,34,0.08)] flex items-center justify-center transition-colors"
            title="Center on my location"
            aria-label="Locate area"
          >
            <Locate className="w-4 h-4 text-oxblood" />
          </button>

          <button
            type="button"
            onClick={toggleZoom}
            className="w-11 h-11 border border-paper-line rounded-[3px] bg-paper/95 hover:bg-paper text-ink shadow-[0_4px_14px_rgba(38,42,34,0.08)] flex items-center justify-center transition-colors font-mono font-bold text-base"
            title="Toggle Map Zoom"
            aria-label="Toggle Zoom"
          >
            {zoomLevel > 1 ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Interactive Tactical Map Canvas */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out origin-center"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        {/* Tactical Canvas Background Grid & Topo Rings */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              radial-gradient(circle at 18% 28%, rgba(78, 100, 73, 0.09) 0 75px, transparent 76px),
              radial-gradient(circle at 80% 70%, rgba(166, 54, 42, 0.08) 0 100px, transparent 101px),
              linear-gradient(28deg, transparent 49%, rgba(201, 188, 156, 0.8) 49.2%, rgba(201, 188, 156, 0.8) 50%, transparent 50.2%),
              linear-gradient(118deg, transparent 47%, rgba(201, 188, 156, 0.6) 47.2%, rgba(201, 188, 156, 0.6) 47.7%, transparent 47.9%)
            `,
          }}
        />

        {/* Archival Grid Borders */}
        <div className="absolute inset-[10%] border border-dashed border-ink/20 transform -rotate-1 pointer-events-none" />

        {/* Tactical Archival Seal Watermark */}
        <div className="absolute right-6 top-24 font-mono font-bold text-[10px] tracking-[0.14em] text-ink/30 transform -rotate-6 select-none pointer-events-none uppercase">
          {currentCity} READER NETWORK ARCHIVE
        </div>

        {/* Stylized Road Network Lines */}
        <span className="absolute h-[2.5px] bg-paper-line/90 origin-left -rotate-12 w-[58%] left-[6%] top-[68%] pointer-events-none" />
        <span className="absolute h-[2px] bg-paper-line/80 origin-left rotate-[24deg] w-[45%] left-[28%] top-[26%] pointer-events-none" />
        <span className="absolute h-[2.5px] bg-paper-line/90 origin-left -rotate-6 w-[50%] left-[40%] top-[70%] pointer-events-none" />
        <span className="absolute h-[2px] bg-paper-line/80 origin-left -rotate-[38deg] w-[35%] left-[24%] top-[42%] pointer-events-none" />
        <span className="absolute h-[2px] bg-paper-line/80 origin-left rotate-[58deg] w-[30%] left-[56%] top-[38%] pointer-events-none" />

        {/* River Waterway Band */}
        <div className="absolute w-[130%] h-[120px] -left-[10%] bottom-[8%] bg-moss/[0.08] border-y border-dashed border-moss/30 -rotate-3 pointer-events-none" />

        {/* Interactive Stall Pin Markers */}
        {stalls.map((stall, idx) => {
          const isSelected = selectedStallIndex === idx;
          const isOpen = stall.status === "open";

          return (
            <button
              key={stall.id}
              type="button"
              onClick={() => onSelectStall(idx)}
              className={`absolute z-10 flex flex-col items-center gap-1.5 -translate-x-1/2 -translate-y-full focus:outline-none transition-all duration-200 group cursor-pointer ${
                isSelected ? "z-30 scale-110" : "hover:scale-105"
              }`}
              style={{ left: `${stall.x}%`, top: `${stall.y}%` }}
              aria-label={`Select ${stall.name}`}
            >
              {/* Pin Diamond Indicator */}
              <div
                className={`w-7 h-7 flex items-center justify-center border-2 border-paper rounded-full rounded-br-none shadow-[0_3px_8px_rgba(38,42,34,0.25)] transform -rotate-45 transition-colors ${
                  isSelected
                    ? "bg-brass ring-4 ring-brass/30"
                    : isOpen
                    ? "bg-oxblood group-hover:bg-oxblood-dark"
                    : "bg-ink-soft group-hover:bg-ink"
                }`}
              >
                <span className="font-mono font-bold text-[9.5px] text-paper transform rotate-45 select-none">
                  BX
                </span>
              </div>

              {/* Pin Name Label Card */}
              <span
                className={`hidden sm:inline-block px-2 py-0.5 border text-[9.5px] font-mono uppercase tracking-wider rounded-[2px] shadow-sm whitespace-nowrap transition-colors ${
                  isSelected
                    ? "bg-paper border-brass text-ink font-bold ring-1 ring-brass/40"
                    : "bg-paper-card/95 border-paper-line text-ink-soft group-hover:text-ink group-hover:border-ink/50"
                }`}
              >
                {stall.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Map Legend strictly anchored at Bottom-Left */}
      <div className="absolute bottom-4 left-4 z-20 p-3 border border-paper-line rounded-[3px] bg-paper-card/95 backdrop-blur-[2px] font-mono text-[9.5px] uppercase tracking-wider shadow-sm space-y-1.5 pointer-events-auto">
        <div className="flex items-center gap-2 text-ink-soft">
          <span className="w-2.5 h-2.5 rounded-full bg-moss shrink-0" />
          <span>Open now</span>
        </div>
        <div className="flex items-center gap-2 text-ink-soft">
          <span className="w-2.5 h-2.5 rounded-full bg-oxblood shrink-0" />
          <span>Available stall</span>
        </div>
        <div className="flex items-center gap-2 text-ink-soft">
          <span className="w-2.5 h-2.5 rounded-full bg-brass shrink-0" />
          <span>Selected</span>
        </div>
      </div>
    </div>
  );
}
