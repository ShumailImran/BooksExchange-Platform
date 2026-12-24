import React from "react";
import { BookOpen } from "lucide-react";

interface BookSynopsisCardProps {
  description: string;
  tags?: string[];
}

export function BookSynopsisCard({ description, tags }: BookSynopsisCardProps) {
  return (
    <div className="space-y-4">
      {/* Synopsis Card */}
      <div className="bg-paper-card border border-paper-line rounded-lg p-6 space-y-3">
        <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-moss flex items-center gap-2">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          Book Synopsis &amp; Details
        </h3>
        <p className="font-body text-ink text-base leading-relaxed whitespace-pre-line">
          {description}
        </p>
      </div>

      {/* Tags Chips */}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="region" aria-label="Book tags">
          <span className="font-mono text-xs text-ink-muted uppercase mr-1">Tags:</span>
          {tags.map((t) => (
            <span
              key={t}
              className="font-mono text-xs text-ink-soft bg-paper border border-dashed border-paper-line px-2.5 py-1 rounded"
            >
              #{t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
