import React from "react";
import Link from "next/link";

export function CatalogueHero() {
  return (
    <>


      {/* Hero Section */}
      <section className="pb-8 sm:pb-10">
        <div className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-moss inline-flex items-center gap-2.5 before:content-[''] before:w-[18px] before:h-[1px] before:bg-moss mb-3">
          The Bookshelf Archive
        </div>
        <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[54px] text-ink leading-[1.05] tracking-tight mb-3">
          Find your next story.
        </h1>
        <p className="font-body text-ink-soft text-base sm:text-lg max-w-2xl leading-relaxed">
          Browse books listed by readers, discover copies near you, and follow each book{"'"}s
          living journey before requesting an exchange.
        </p>
      </section>
    </>
  );
}
