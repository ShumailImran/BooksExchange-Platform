import React from "react";
import { Plus, Hash } from "lucide-react";
import { ForumCategory } from "@booksexchange/shared";

export const CATEGORIES: { label: string; value: ForumCategory | "All" }[] = [
  { label: "All Topics", value: "All" },
  { label: "General", value: "General" },
  { label: "Reviews", value: "Reviews" },
  { label: "Recommendations", value: "Recommendations" },
  { label: "Trending", value: "Trending" },
  { label: "Events", value: "Events" },
  { label: "Help", value: "Help" },
];

export const StartDiscussionButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="btn btn-primary w-full py-3 px-4 whitespace-nowrap flex items-center justify-center gap-2 text-[13px] font-mono uppercase tracking-wider"
  >
    <Plus className="w-4 h-4 shrink-0" />
    Start Discussion
  </button>
);

export const CategoriesSidebar = ({
  category,
  setCategory,
  className = ""
}: {
  category: ForumCategory | "All";
  setCategory: (c: ForumCategory | "All") => void;
  className?: string;
}) => {
  return (
    <div className={`bg-paper-card border border-paper-line rounded-lg p-4 ${className}`}>
      <h3 className="text-xs font-mono tracking-wider uppercase text-ink-muted mb-4 px-2">Categories</h3>
      <nav className="space-y-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-body transition-colors flex items-center gap-2 ${category === c.value
              ? "bg-brass/10 text-brass font-bold"
              : "text-ink-soft hover:bg-paper hover:text-ink"
              }`}
          >
            <Hash className="w-4 h-4 opacity-50" />
            {c.label}
          </button>
        ))}
      </nav>
    </div>
  );
};
