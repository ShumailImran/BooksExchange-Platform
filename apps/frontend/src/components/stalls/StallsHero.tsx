import React from "react";
import Link from "next/link";
import { PlusCircle } from "lucide-react";

interface StallsHeroProps {
  currentCity?: string;
}

export function StallsHero({ currentCity = "Lahore" }: StallsHeroProps) {
  return (
    <>
      {/* Hero Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-moss inline-flex items-center gap-2.5 before:content-[''] before:w-[18px] before:h-[1px] before:bg-moss mb-3">
            Physical Exchange Network
          </div>
          <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[54px] text-ink leading-[1.05] tracking-tight mb-3">
            Find a place to pass a book on.
          </h1>
          <p className="font-body text-ink-soft text-base sm:text-lg max-w-2xl leading-relaxed">
            Discover nearby BooksExchange stalls, check opening hours, and choose a convenient
            place for your next reader-to-reader handoff.
          </p>
        </div>

        {/* Action Controls & Location Status Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-start md:self-end shrink-0">

          <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full border border-paper-line bg-paper-card text-ink font-mono text-xs uppercase tracking-wider whitespace-nowrap shadow-sm">
            <span className="w-2 h-2 rounded-full bg-moss animate-pulse" />
            <span>Showing stalls near {currentCity}</span>
          </div>
        </div>
      </section>
    </>
  );
}
