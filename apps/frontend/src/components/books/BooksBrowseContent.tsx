"use client";

import React from "react";
import { X } from "lucide-react";
import { useBookFilters, useBooks } from "@/hooks";
import { CatalogueHero } from "@/components/books/CatalogueHero";
import { CatalogueFilters } from "@/components/books/CatalogueFilters";
import { CatalogueSearch } from "@/components/books/CatalogueSearch";
import { CatalogueTopBar } from "@/components/books/CatalogueTopBar";
import { BookGrid } from "@/components/books/BookGrid";
import { Pagination } from "@/components/books/Pagination";

export function BooksBrowseContent() {
  const filters = useBookFilters();
  const { books, totalItems, totalPages, genreCounts, isLoading, isFetching, isError } = useBooks({
    search: filters.search,
    genre: filters.genre,
    condition: filters.condition,
    location: filters.location,
    maxPoints: filters.maxPoints,
    sort: filters.sort,
    page: filters.page,
  });

  const hasActiveFilterChips =
    filters.selectedGenres.length > 0 ||
    Boolean(filters.condition) ||
    filters.maxPoints < 300;

  return (
    <div className="min-h-screen bg-paper py-8 sm:py-10">
      <div className="wrap max-w-[1180px]">
        {/* Breadcrumb & Hero Header Component */}
        <CatalogueHero />

        {/* Discovery 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)] gap-8 lg:gap-10 items-start">
          {/* Refine Archive Sidebar Component */}
          <CatalogueFilters
            selectedGenres={filters.selectedGenres}
            onToggleGenre={filters.toggleGenre}
            onClearGenres={filters.clearGenres}
            genreCounts={genreCounts}
            condition={filters.condition}
            setCondition={filters.setCondition}
            maxPoints={filters.maxPoints}
            setMaxPoints={filters.setMaxPoints}
            hasActiveFilters={hasActiveFilterChips}
            onClear={filters.reset}
          />

          {/* Right Catalogue Content Area */}
          <section aria-label="Book Catalogue Discovery" className="min-w-0">
            {/* Search Input Component */}
            <CatalogueSearch
              searchInput={filters.searchInput}
              setSearchInput={filters.setSearchInput}
            />

            {/* Removable Active Filter Chips & Clear All */}
            {hasActiveFilterChips && (
              <div className="flex flex-wrap items-center gap-2 mb-4 p-2.5 sm:p-3 bg-paper-card border border-paper-line rounded-lg">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-muted mr-1">
                  Active Filters:
                </span>

                {/* Genre Chips */}
                {filters.selectedGenres.map((g) => (
                  <span
                    key={g}
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 text-xs font-medium rounded-full bg-oxblood/10 text-oxblood border border-oxblood/20 shadow-2xs group animate-in fade-in duration-150"
                  >
                    <span>{g}</span>
                    <button
                      type="button"
                      onClick={() => filters.removeGenre(g)}
                      className="hover:bg-oxblood/20 rounded-full p-0.5 text-oxblood transition-colors cursor-pointer"
                      aria-label={`Remove ${g} filter`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {/* Condition Chip */}
                {filters.condition && (
                  <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 text-xs font-medium rounded-full bg-paper-dark text-ink border border-paper-line shadow-2xs group animate-in fade-in duration-150">
                    <span>Condition: {filters.condition}</span>
                    <button
                      type="button"
                      onClick={() => filters.setCondition("")}
                      className="hover:bg-ink/10 rounded-full p-0.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
                      aria-label="Remove condition filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Max Points Chip */}
                {filters.maxPoints < 300 && (
                  <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 text-xs font-medium rounded-full bg-paper-dark text-ink border border-paper-line shadow-2xs group animate-in fade-in duration-150">
                    <span>Max {filters.maxPoints} pts</span>
                    <button
                      type="button"
                      onClick={() => filters.setMaxPoints(300)}
                      className="hover:bg-ink/10 rounded-full p-0.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
                      aria-label="Remove max points filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Clear All Action */}
                <button
                  type="button"
                  onClick={filters.reset}
                  className="ml-auto text-xs font-mono font-bold text-oxblood hover:text-oxblood-dark underline transition-colors cursor-pointer py-0.5"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Catalogue Top Bar (Count & Sort) Component */}
            <CatalogueTopBar
              totalItems={totalItems}
              sort={filters.sort}
              onSortChange={filters.setSort}
            />

            {/* Book Grid Component */}
            <BookGrid
              books={books}
              isLoading={isLoading}
              isFetching={isFetching}
              isError={isError}
              hasActiveFilters={filters.hasActiveFilters}
              onReset={filters.reset}
            />

            {/* Archival Pagination Component */}
            <Pagination
              currentPage={filters.page}
              totalPages={totalPages}
              onPageChange={filters.setPage}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
