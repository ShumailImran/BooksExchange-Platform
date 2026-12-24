"use client";

import React from "react";

interface CatalogueTopBarProps {
  totalItems: number;
  sort: string;
  onSortChange: (sort: string) => void;
}

export function CatalogueTopBar({
  totalItems,
  sort,
  onSortChange,
}: CatalogueTopBarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-6 border-b border-dashed border-paper-line">
      <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
        {totalItems} {totalItems === 1 ? "copy" : "copies"} in the archive
      </span>

      <label className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted cursor-pointer">
        <span>Sort by</span>
        <select
          id="sort"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="h-9 px-3 border border-paper-line rounded-[3px] bg-paper-card text-ink font-mono text-xs focus:outline-none focus:border-oxblood cursor-pointer"
        >
          <option value="recent">Recently listed</option>
          <option value="points">Lowest points</option>
          <option value="title">Title A–Z</option>
        </select>
      </label>
    </div>
  );
}
