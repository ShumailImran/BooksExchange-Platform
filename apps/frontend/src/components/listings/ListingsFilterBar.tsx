"use client";

import React from "react";

export type ListingsTab = "listed" | "acquired";

interface ListingsFilterBarProps {
  activeTab: ListingsTab;
  onTabChange: (tab: ListingsTab) => void;
  listedCount: number;
  acquiredCount: number;
}

export function ListingsFilterBar({
  activeTab,
  onTabChange,
  listedCount,
  acquiredCount,
}: ListingsFilterBarProps) {
  return (
    <div
      role="tablist"
      aria-label="Book listings views"
      className="flex items-center gap-4 border-b border-paper-line"
    >
      <button
        type="button"
        role="tab"
        id="tab-listed"
        aria-selected={activeTab === "listed"}
        aria-controls="panel-listed"
        tabIndex={activeTab === "listed" ? 0 : -1}
        onClick={() => onTabChange("listed")}
        className={`pb-3 px-1 font-mono text-xs uppercase tracking-wider transition-colors border-b-2 ${
          activeTab === "listed"
            ? "border-oxblood text-oxblood font-bold"
            : "border-transparent text-ink-soft hover:text-ink"
        }`}
      >
        Manage Listings ({listedCount})
      </button>

      <button
        type="button"
        role="tab"
        id="tab-acquired"
        aria-selected={activeTab === "acquired"}
        aria-controls="panel-acquired"
        tabIndex={activeTab === "acquired" ? 0 : -1}
        onClick={() => onTabChange("acquired")}
        className={`pb-3 px-1 font-mono text-xs uppercase tracking-wider transition-colors border-b-2 ${
          activeTab === "acquired"
            ? "border-oxblood text-oxblood font-bold"
            : "border-transparent text-ink-soft hover:text-ink"
        }`}
      >
        Acquired Books ({acquiredCount})
      </button>
    </div>
  );
}
