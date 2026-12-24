"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export const CATALOGUE_GENRES = [
  "Fiction",
  "Non-Fiction",
  "Science Fiction",
  "Fantasy",
  "Mystery",
  "Thriller",
  "Romance",
  "Horror",
  "Biography",
  "History",
  "Science",
  "Philosophy",
  "Poetry",
  "Drama",
  "Self-Help",
  "Business",
  "Travel",
  "Art",
  "Religion",
  "Children",
  "Classic",
  "Other",
];

export function getGenreCount(g: string, counts?: Record<string, number>): number {
  if (!counts) return 0;
  let total = counts[g] || 0;
  const lower = g.toLowerCase();
  if (lower === "classic" || lower === "classics") {
    total = (counts["Classic"] || 0) + (counts["Classics"] || 0);
  } else if (lower === "science fiction" || lower === "sci-fi") {
    total = (counts["Science Fiction"] || 0) + (counts["Sci-Fi"] || 0);
  } else if (lower === "science") {
    total =
      (counts["Science"] || 0) +
      (counts["Tech"] || 0) +
      (counts["Technology"] || 0) +
      (counts["Software Engineering"] || 0);
  }
  return total;
}

interface GenrePillsFilterProps {
  selectedGenres: string[];
  onToggleGenre: (genre: string) => void;
  onClearGenres: () => void;
  genreCounts?: Record<string, number>;
  className?: string;
}

export function GenrePillsFilter({
  selectedGenres = [],
  onToggleGenre,
  onClearGenres,
  genreCounts,
  className = "",
}: GenrePillsFilterProps) {
  const [showAll, setShowAll] = useState(false);

  // 1. Map all 22 genres with count and selected status
  const allGenreItems = useMemo(() => {
    return CATALOGUE_GENRES.map((name) => {
      const count = getGenreCount(name, genreCounts);
      const isSelected = selectedGenres.some(
        (sg) => sg.toLowerCase() === name.toLowerCase()
      );
      return { name, count, isSelected };
    }).sort((a, b) => {
      // Popularity sort descending, then alphabetical
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });
  }, [genreCounts, selectedGenres]);

  // Populated genres (count > 0 or currently selected)
  const populatedGenres = useMemo(() => {
    return allGenreItems.filter((item) => item.count > 0 || item.isSelected);
  }, [allGenreItems]);

  // Genres to display based on showAll toggle
  const displayedGenres = useMemo(() => {
    if (showAll) return allGenreItems;
    // By default show populated genres (or top 8)
    return populatedGenres.length > 0 ? populatedGenres : allGenreItems.slice(0, 8);
  }, [showAll, allGenreItems, populatedGenres]);

  const hasSelected = selectedGenres.length > 0;
  const hasMoreGenres = allGenreItems.length > displayedGenres.length || showAll;

  return (
    <div className={className}>
      {/* Header: Label and Reset */}
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-ink-muted font-mono font-bold text-[10px] uppercase tracking-wider">
          Genre ({populatedGenres.length})
        </span>
        {hasSelected && (
          <button
            type="button"
            onClick={onClearGenres}
            className="text-[10px] font-mono font-semibold text-oxblood hover:underline cursor-pointer"
          >
            Reset ({selectedGenres.length})
          </button>
        )}
      </div>

      {/* Wrapping Pill Buttons */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2 items-center">
        {displayedGenres.map(({ name, count, isSelected }) => {
          return (
            <button
              key={name}
              type="button"
              aria-pressed={isSelected}
              title={`${name} (${count} books)`}
              onClick={() => onToggleGenre(name)}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 py-1 rounded-full border text-xs font-body transition-all duration-150 cursor-pointer select-none active:scale-95 focus:outline-none focus:ring-2 focus:ring-oxblood/30 ${
                isSelected
                  ? "bg-oxblood text-paper border-oxblood shadow-xs font-semibold"
                  : "border-paper-line bg-paper text-ink hover:bg-paper-dark hover:border-ink-soft/40 shadow-2xs"
              }`}
            >
              <span className="truncate max-w-[130px] sm:max-w-[150px]">
                {name}
              </span>
              <span
                className={`text-[10px] font-mono tabular-nums ${
                  isSelected ? "text-paper/85 font-semibold" : "text-ink-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}

        {/* Toggle between populated genres and all 22 */}
        {hasMoreGenres && (
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="inline-flex items-center gap-1 min-h-[32px] px-2 py-1 text-xs font-mono font-semibold text-oxblood hover:text-oxblood-dark transition-colors cursor-pointer"
          >
            {showAll ? (
              <>
                <span>Show fewer</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <span>+ Show all {CATALOGUE_GENRES.length}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
