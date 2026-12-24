"use client";

import React, { useState } from "react";
import { SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";
import { GenrePillsFilter } from "@/components/books/GenrePillsFilter";

const CONDITIONS = [
  { label: "New", value: "New" },
  { label: "Like New", value: "Like New" },
  { label: "Good", value: "Good" },
  { label: "Fair", value: "Fair" },
  { label: "Poor", value: "Poor" },
];

interface CatalogueFiltersProps {
  selectedGenres: string[];
  onToggleGenre: (g: string) => void;
  onClearGenres: () => void;
  genreCounts?: Record<string, number>;
  condition: string;
  setCondition: (c: string) => void;
  maxPoints: number;
  setMaxPoints: (p: number) => void;
  onClear: () => void;
  hasActiveFilters?: boolean;
}

export function CatalogueFilters({
  selectedGenres,
  onToggleGenre,
  onClearGenres,
  genreCounts,
  condition,
  setCondition,
  maxPoints,
  setMaxPoints,
  onClear,
  hasActiveFilters,
}: CatalogueFiltersProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const isAnyFilterActive =
    hasActiveFilters !== undefined
      ? hasActiveFilters
      : (selectedGenres && selectedGenres.length > 0) ||
        Boolean(condition) ||
        maxPoints < 300;

  return (
    <aside
      aria-label="Catalogue filters"
      className="bg-paper-card/85 border border-paper-line rounded-lg p-5 sm:p-6 shadow-sm lg:sticky lg:top-24 max-h-[calc(100vh-7rem)] overflow-y-auto"
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-paper-line">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-ink-soft hidden lg:inline-block" />
          <h2 className="font-display font-bold text-xl text-ink m-0">
            Refine Archive
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {isAnyFilterActive && (
            <button
              onClick={onClear}
              type="button"
              className="border-0 bg-transparent text-oxblood hover:text-oxblood-dark font-mono font-bold text-[11px] uppercase tracking-wider p-1 transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}

          {/* Mobile Accordion Toggle */}
          <button
            type="button"
            onClick={() => setMobileExpanded(!mobileExpanded)}
            className="lg:hidden p-1.5 text-ink-soft hover:text-ink cursor-pointer"
            aria-label="Toggle filters accordion"
          >
            {mobileExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Filter Groups Container */}
      <div className={`${mobileExpanded ? "block" : "hidden"} lg:block divide-y divide-dashed divide-paper-line`}>
        {/* Genre Group as Pills */}
        <div className="py-4">
          <GenrePillsFilter
            selectedGenres={selectedGenres}
            onToggleGenre={onToggleGenre}
            onClearGenres={onClearGenres}
            genreCounts={genreCounts}
          />
        </div>

        {/* Condition Group as Pills */}
        <div className="py-4">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-ink-muted font-mono font-bold text-[10px] uppercase tracking-wider">
              Condition
            </span>
            {condition && (
              <button
                type="button"
                onClick={() => setCondition("")}
                className="text-[10px] font-mono font-semibold text-oxblood hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {CONDITIONS.map((c) => {
              const isChecked = condition.toLowerCase() === c.value.toLowerCase();
              return (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={isChecked}
                  onClick={() => setCondition(isChecked ? "" : c.value)}
                  className={`inline-flex items-center justify-center min-h-[32px] sm:min-h-[34px] px-3 py-1 rounded-full border text-xs font-body transition-all duration-150 cursor-pointer select-none active:scale-95 focus:outline-none focus:ring-2 focus:ring-oxblood/30 ${
                    isChecked
                      ? "bg-oxblood text-paper border-oxblood shadow-xs font-semibold"
                      : "border-paper-line bg-paper text-ink hover:bg-paper-dark hover:border-ink-soft/40 shadow-2xs"
                  }`}
                >
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Points Budget Range Slider */}
        <div className="pt-4">
          <span className="block mb-2.5 text-ink-muted font-mono font-bold text-[10px] uppercase tracking-wider">
            Points Budget
          </span>
          <input
            type="range"
            min={20}
            max={300}
            step={5}
            value={maxPoints}
            onChange={(e) => setMaxPoints(Number(e.target.value))}
            className="w-full accent-oxblood cursor-pointer h-2 bg-paper-dark rounded-lg"
          />
          <div className="flex justify-between items-center mt-2 text-[10px] font-mono text-ink-muted">
            <span>20 pts</span>
            <span className="text-oxblood font-bold text-xs">{maxPoints} pts max</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
