"use client";

import React from "react";
import Link from "next/link";
import { StallItem } from "./StallsMapCanvas";
import { BookOpen, CheckCircle, PlusCircle } from "lucide-react";

interface StallsListPanelProps {
  stalls: StallItem[];
  selectedStallIndex: number | null;
  onSelectStall: (index: number) => void;
  activeFilter: "all" | "open" | "pickup";
  onFilterChange: (filter: "all" | "open" | "pickup") => void;
}

export function StallsListPanel({
  stalls,
  selectedStallIndex,
  onSelectStall,
  activeFilter,
  onFilterChange,
}: StallsListPanelProps) {
  return (
    <aside
      aria-label="Nearby exchange stalls"
      className="border border-paper-line rounded-lg bg-paper-card/85 shadow-tactile flex flex-col h-[540px] sm:h-[620px] lg:h-[650px] w-full overflow-hidden"
    >
      {/* Panel Header (Fixed / Non-scrolling) */}
      <div className="p-5 sm:p-6 border-b border-paper-line bg-paper-card shrink-0">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display font-bold text-2xl text-ink m-0">
            Nearby Stalls
          </h2>
          <span className="font-mono text-xs uppercase text-ink-muted tracking-wider font-semibold">
            {stalls.length} found
          </span>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 mt-4">
          <button
            type="button"
            onClick={() => onFilterChange("all")}
            className={`px-3 py-1 rounded-full font-mono text-[10.5px] uppercase tracking-wider border transition-all ${activeFilter === "all"
              ? "bg-moss/10 text-moss border-moss font-bold shadow-sm"
              : "bg-transparent text-ink-soft border-paper-line hover:border-ink-soft hover:text-ink"
              }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => onFilterChange("open")}
            className={`px-3 py-1 rounded-full font-mono text-[10.5px] uppercase tracking-wider border transition-all ${activeFilter === "open"
              ? "bg-moss/10 text-moss border-moss font-bold shadow-sm"
              : "bg-transparent text-ink-soft border-paper-line hover:border-ink-soft hover:text-ink"
              }`}
          >
            Open now
          </button>
          <button
            type="button"
            onClick={() => onFilterChange("pickup")}
            className={`px-3 py-1 rounded-full font-mono text-[10.5px] uppercase tracking-wider border transition-all ${activeFilter === "pickup"
              ? "bg-moss/10 text-moss border-moss font-bold shadow-sm"
              : "bg-transparent text-ink-soft border-paper-line hover:border-ink-soft hover:text-ink"
              }`}
          >
            Pickup
          </button>
        </div>
      </div>

      {/* Scrollable Stall List (Scrolls independently within fixed container) */}
      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-dashed divide-paper-line">
        {stalls.length === 0 ? (
          <div className="p-8 text-center text-ink-muted">
            <p className="font-mono text-xs uppercase tracking-wider">
              No stalls matching filter
            </p>
          </div>
        ) : (
          stalls.map((stall, idx) => {
            const isSelected = selectedStallIndex === idx;
            const isOpen = stall.status === "open";

            return (
              <button
                key={stall.id}
                type="button"
                onClick={() => onSelectStall(idx)}
                className={`w-full p-4 sm:p-5 text-left transition-colors cursor-pointer focus:outline-none focus:bg-paper-dark/30 ${isSelected
                  ? "bg-paper-dark/50 border-l-4 border-l-oxblood"
                  : "hover:bg-paper-dark/25"
                  }`}
              >
                {/* Stall Name + Distance */}
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display font-semibold text-base sm:text-lg text-ink leading-snug">
                    {stall.name}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted shrink-0">
                    {stall.distance}
                  </span>
                </div>

                {/* Stall Address */}
                <p className="font-body text-xs sm:text-sm text-ink-soft mt-1 mb-2.5 line-clamp-1">
                  {stall.address}
                </p>

                {/* Meta Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider border font-bold ${isOpen
                      ? "bg-moss/10 text-moss border-moss/40"
                      : "bg-oxblood/10 text-oxblood border-oxblood/40"
                      }`}
                  >
                    {isOpen ? "Open now" : "Busy"}
                  </span>

                  {stall.pickup && (
                    <span className="px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider border border-paper-line bg-paper text-ink-soft">
                      Pickup
                    </span>
                  )}

                  {stall.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider border border-moss/30 bg-moss/5 text-moss">
                      <CheckCircle className="w-2.5 h-2.5" />
                      Verified
                    </span>
                  )}

                  {stall.activeBooksCount !== undefined && stall.activeBooksCount > 0 && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-brass font-bold ml-auto">
                      <BookOpen className="w-3 h-3" />
                      {stall.activeBooksCount} books
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
