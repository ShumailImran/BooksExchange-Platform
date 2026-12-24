"use client";

import React from "react";

interface CatalogueSearchProps {
  searchInput: string;
  setSearchInput: (value: string) => void;
}

export function CatalogueSearch({
  searchInput,
  setSearchInput,
}: CatalogueSearchProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2.5 mb-4">
      <div className="relative flex-1">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[11px] uppercase tracking-wider text-ink-muted select-none pointer-events-none">
          SEARCH
        </span>
        <input
          id="search"
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search title, author, or keywords..."
          className="w-full h-12 pl-20 pr-4 font-body text-sm sm:text-base text-ink bg-paper-card border border-paper-line rounded-[3px] focus:outline-none focus:border-oxblood focus:ring-2 focus:ring-oxblood/10 placeholder:text-ink-muted/70 transition-all"
        />
      </div>
      <button
        type="submit"
        className="px-5 h-12 bg-oxblood hover:bg-oxblood-dark text-paper font-semibold text-sm rounded-[3px] transition-colors shrink-0 shadow-sm"
      >
        Search
      </button>
    </form>
  );
}
