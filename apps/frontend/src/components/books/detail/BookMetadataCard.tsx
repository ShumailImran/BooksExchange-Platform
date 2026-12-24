import React from "react";
import { Eye, Globe } from "lucide-react";

interface BookMetadataCardProps {
  isbn?: string;
  viewCount?: number;
  language?: string;
}

export function BookMetadataCard({ isbn, viewCount = 0, language = "English" }: BookMetadataCardProps) {
  return (
    <div className="bg-paper-card border border-paper-line rounded-lg p-5 space-y-3 font-mono text-xs text-ink-soft">
      {isbn && (
        <div className="flex items-center justify-between pb-2 border-b border-dashed border-paper-line">
          <span>ISBN Identifier</span>
          <span className="text-ink font-semibold">{isbn}</span>
        </div>
      )}

      <div className="flex items-center justify-between pb-2 border-b border-dashed border-paper-line">
        <span className="inline-flex items-center gap-1.5">
          <Eye className="w-4 h-4 text-ink-soft" aria-hidden="true" />
          Reader Views
        </span>
        <span className="text-ink font-semibold">{viewCount} views</span>
      </div>

      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5">
          <Globe className="w-4 h-4 text-ink-soft" aria-hidden="true" />
          Language
        </span>
        <span className="text-ink font-semibold">{language}</span>
      </div>
    </div>
  );
}
