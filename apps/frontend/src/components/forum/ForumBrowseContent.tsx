"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForumTopics, useDebounce } from "@/hooks";
import { ForumCategory, IForumTopic } from "@booksexchange/shared";
import { CreateTopicModal } from "@/components/forum/CreateTopicModal";
import { StartDiscussionButton, CategoriesSidebar, CATEGORIES } from "@/components/forum/ForumSidebar";
import { TopicListItem } from "@/components/forum/TopicListItem";
import { Search, MessageSquare, AlertCircle, Loader2 } from "lucide-react";

interface ForumBrowseContentProps {
  initialTopics?: IForumTopic[];
}

export function ForumBrowseContent({ initialTopics }: ForumBrowseContentProps) {
  const router = useRouter();
  const [category, setCategory] = useState<ForumCategory | "All">("All");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: topics = initialTopics || [], isLoading, error } = useForumTopics(
    category === "All" ? undefined : category,
    debouncedSearch || undefined,
    { initialData: category === "All" && !debouncedSearch ? initialTopics : undefined }
  );

  return (
    <div className="bg-paper min-h-screen">
      <div className="wrap section-standard max-w-5xl md:grid md:grid-cols-[240px_1fr] md:gap-x-8 md:gap-y-6 flex flex-col gap-6">

        {/* ── Row 1: Button (Left) & Header (Right) ── */}
        <div className="flex flex-col justify-end pb-1 md:pb-6">
          <StartDiscussionButton onClick={() => setIsModalOpen(true)} />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-0 md:pb-6">
          <div>
            <span className="font-mono text-xs tracking-widest uppercase text-moss font-bold inline-flex items-center gap-2 mb-1">
              <MessageSquare className="w-4 h-4" />
              Community
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink leading-none">Forum</h1>
            <p className="text-ink-soft font-body mt-2">Discuss books, trading tips, and recommendations.</p>
          </div>
          <div className="relative w-full sm:w-64 shrink-0 mb-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              placeholder="Search topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-lg pl-9 pr-4 py-2 text-sm font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-oxblood/50 focus:ring-1 focus:ring-oxblood/50"
            />
          </div>
        </div>

        {/* Mobile category pills */}
        <div className="md:hidden flex overflow-x-auto pb-2 gap-2 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider font-bold transition-colors border ${
                category === c.value
                  ? "bg-brass border-brass text-white"
                  : "bg-paper-card border-paper-line text-ink-soft"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* ── Row 2: Categories (Left) & Topics List (Right) ── */}
        <div className="relative hidden md:block">
          <CategoriesSidebar 
            category={category} 
            setCategory={setCategory} 
            className="sticky top-8"
          />
        </div>

        <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden flex flex-col min-h-[400px]">
          {isLoading && !topics.length ? (
            <div className="flex-1 flex items-center justify-center p-16">
              <Loader2 className="w-10 h-10 animate-spin text-oxblood" />
            </div>
          ) : error ? (
            <div className="p-16 text-center text-oxblood flex flex-col items-center">
              <AlertCircle className="w-8 h-8 mb-3 opacity-50" />
              <p className="font-body">Failed to load forum topics.</p>
            </div>
          ) : topics.length === 0 ? (
            <div className="p-16 text-center flex flex-col items-center justify-center h-full">
              <MessageSquare className="w-12 h-12 text-ink-muted opacity-30 mb-4" />
              <h3 className="font-display font-bold text-xl text-ink mb-2">No topics found</h3>
              <p className="font-body text-ink-soft mb-6 max-w-sm text-sm">
                {search ? "No discussions match your search." : "Be the first to start a discussion in this category!"}
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn btn-primary px-5 py-2 text-sm"
              >
                Start Discussion
              </button>
            </div>
          ) : (
            <div className="divide-y divide-paper-line overflow-y-auto">
              {topics.map((topic: any) => (
                <TopicListItem key={topic._id} topic={topic} />
              ))}
            </div>
          )}
        </div>

        {/* Modal */}
        {isModalOpen && (
          <CreateTopicModal
            onClose={() => setIsModalOpen(false)}
            onSuccess={(newId) => {
              setIsModalOpen(false);
              router.push(`/forum/${newId}`);
            }}
          />
        )}
      </div>
    </div>
  );
}
