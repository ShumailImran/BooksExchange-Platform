"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/** Returns at most 2-3 windowed page numbers with ellipsis for responsive layouts. */
function buildPageWindow(current: number, total: number): (number | "...")[] {
  if (total <= 3) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  let start = Math.max(1, current - 1);
  let end = Math.min(total, current + 1);

  if (current <= 2) {
    start = 1;
    end = 3;
  } else if (current >= total - 1) {
    start = total - 2;
    end = total;
  }

  const result: (number | "...")[] = [];
  if (start > 1) {
    result.push("...");
  }
  for (let i = start; i <= end; i++) {
    result.push(i);
  }
  if (end < total) {
    result.push("...");
  }
  return result;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const window = buildPageWindow(currentPage, totalPages);

  return (
    <nav
      aria-label="Catalogue Pagination"
      className="flex flex-col items-center gap-2.5 mt-10 pt-6 border-t border-dashed border-paper-line"
    >
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="min-w-[36px] sm:min-w-[38px] h-[36px] sm:h-[38px] px-2.5 sm:px-3 border border-paper-line rounded-[3px] bg-transparent text-ink-soft disabled:opacity-35 disabled:cursor-not-allowed hover:border-oxblood hover:text-oxblood hover:bg-paper-card font-mono text-xs transition-colors inline-flex items-center justify-center gap-1 select-none"
          aria-label="Previous Page"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        <div className="flex items-center gap-1 sm:gap-1.5">
          {window.map((item, idx) =>
            item === "..." ? (
              <span
                key={`ellipsis-${idx}`}
                className="w-6 sm:w-8 h-9 flex items-center justify-center font-mono text-xs text-ink-muted select-none"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                onClick={() => onPageChange(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`min-w-[36px] sm:min-w-[38px] h-[36px] sm:h-[38px] px-2.5 rounded-[3px] font-mono text-xs font-bold border transition-all select-none ${
                  item === currentPage
                    ? "border-oxblood text-oxblood bg-paper-card shadow-sm ring-1 ring-oxblood/30"
                    : "border-paper-line bg-transparent text-ink-soft hover:border-oxblood hover:text-oxblood hover:bg-paper-card"
                }`}
              >
                {item}
              </button>
            )
          )}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="min-w-[36px] sm:min-w-[38px] h-[36px] sm:h-[38px] px-2.5 sm:px-3 border border-paper-line rounded-[3px] bg-transparent text-ink-soft disabled:opacity-35 disabled:cursor-not-allowed hover:border-oxblood hover:text-oxblood hover:bg-paper-card font-mono text-xs transition-colors inline-flex items-center justify-center gap-1 select-none"
          aria-label="Next Page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <span className="font-mono text-[11px] text-ink-muted select-none">
        Page {currentPage} of {totalPages}
      </span>
    </nav>
  );
}
