"use client";

import React from "react";

const QUICK_CHIPS = [
  { label: "All Books", value: "all" },
  { label: "Fiction", value: "fiction" },
  { label: "Fantasy", value: "fantasy" },
  { label: "Mystery", value: "mystery" },
  { label: "Romance", value: "romance" },
  { label: "Non-fiction", value: "non-fiction" },
  { label: "Sci-Fi", value: "sci-fi" },
];

interface QuickGenreChipsProps {
  selectedGenre: string;
  onSelectGenre: (genre: string) => void;
}

export function QuickGenreChips({
  selectedGenre,
  onSelectGenre,
}: QuickGenreChipsProps) {
  return (
    <div
      role="group"
      aria-label="Quick genre filters"
      className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 no-scrollbar"
    >
      {QUICK_CHIPS.map((chip) => {
        const isActive = selectedGenre.toLowerCase() === chip.value.toLowerCase();
        return (
          <button
            key={chip.value}
            onClick={() => onSelectGenre(chip.value)}
            className={`font-mono text-[10.5px] uppercase tracking-wider px-3 py-1.5 rounded-full whitespace-nowrap border transition-all duration-150 ${
              isActive
                ? "bg-moss/10 text-moss border-moss font-bold shadow-sm"
                : "bg-transparent text-ink-soft border-paper-line hover:border-ink-soft hover:text-ink"
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
