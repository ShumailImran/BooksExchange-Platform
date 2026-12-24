"use client";

import React from "react";
import { BookX, RotateCcw } from "lucide-react";
import { IBook } from "@/types";
import { BookCard } from "./BookCard";

interface BookGridProps {
  books: IBook[];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  hasActiveFilters: boolean;
  onReset: () => void;
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-5">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-paper-card border border-paper-line rounded-[2px] aspect-[2/3] animate-pulse p-4 flex flex-col justify-between"
        >
          <div className="w-full h-2/3 bg-paper-dark/60 rounded-sm" />
          <div className="space-y-2 pt-4">
            <div className="h-3.5 bg-paper-dark/60 rounded w-3/4" />
            <div className="h-2.5 bg-paper-dark/40 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BookGrid({
  books,
  isLoading,
  isFetching,
  isError,
  hasActiveFilters,
  onReset,
}: BookGridProps) {
  if (isLoading) {
    return <GridSkeleton />;
  }

  if (isError) {
    return (
      <div className="p-10 text-center bg-paper-card border border-dashed border-oxblood/40 rounded-lg max-w-lg mx-auto">
        <p className="text-sm font-mono text-oxblood mb-3">
          Failed to load archive books.
        </p>
        <button
          onClick={onReset}
          className="inline-flex items-center gap-2 font-body font-semibold text-sm bg-oxblood text-paper px-5 py-2.5 rounded-md hover:bg-oxblood-dark transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Retry Loading
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="p-12 sm:p-16 text-center border border-dashed border-paper-line bg-paper-card/50 rounded-lg max-w-md mx-auto flex flex-col items-center">
        <BookX className="w-12 h-12 text-ink-muted mb-4 opacity-75" />
        <h2 className="font-display font-bold text-2xl text-ink mb-2">
          No matching copies.
        </h2>
        <p className="font-body text-ink-soft text-sm mb-6 leading-relaxed">
          Try widening your search keywords or clearing one of the active filters.
        </p>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 font-body font-semibold text-xs bg-oxblood text-paper px-4 py-2 rounded-[3px] hover:bg-oxblood-dark transition-colors shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-5 transition-opacity duration-200 ${
        isFetching ? "opacity-60 pointer-events-none" : "opacity-100"
      }`}
    >
      {books.map((book) => (
        <BookCard key={book._id} book={book} />
      ))}
    </div>
  );
}
