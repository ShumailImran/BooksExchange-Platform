"use client";

import React, { useState, useEffect } from "react";
import { X, Loader2, BookOpen } from "lucide-react";
import { createTopic } from "@/lib/api/forum";
import { ForumCategory } from "@booksexchange/shared";

interface CreateTopicModalProps {
  onClose: () => void;
  onSuccess: (topicId: string) => void;
}

const CATEGORIES: ForumCategory[] = ["General", "Reviews", "Recommendations", "Trending", "Events", "Help"];

export function CreateTopicModal({ onClose, onSuccess }: CreateTopicModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ForumCategory>("General");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const newTopic = await createTopic(title.trim(), category, isAnonymous);
      onSuccess(newTopic._id);
    } catch (err: any) {
      setError(err.message || "Failed to create topic");
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-topic-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-paper border border-paper-line rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
      >

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-paper-line bg-paper-card">
          <h2 id="create-topic-modal-title" className="font-display text-2xl font-bold text-ink flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-oxblood" />
            New Discussion
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-ink-soft hover:text-oxblood transition-colors rounded-full p-2 hover:bg-oxblood/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          {error && (
            <div className="bg-oxblood/10 text-oxblood px-4 py-3 rounded-xl text-sm font-body font-medium">
              {error}
            </div>
          )}

          {/* Title */}
          <div className="space-y-2">
            <label className="block text-xs font-mono tracking-wider uppercase text-ink-muted">
              Topic Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you want to discuss?"
              required
              className="w-full bg-paper border border-paper-line rounded-lg px-4 py-3 font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-oxblood/50 focus:ring-1 focus:ring-oxblood/50 transition-all"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="block text-xs font-mono tracking-wider uppercase text-ink-muted">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-3 py-2 text-sm font-body rounded-lg transition-colors border ${category === c
                      ? "bg-brass/10 border-brass text-brass font-bold"
                      : "bg-paper border-paper-line text-ink-soft hover:border-brass/30"
                    }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Anonymous Toggle */}
          <div className="space-y-2 pt-2 border-t border-paper-line">
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="relative flex items-center mt-0.5">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="peer sr-only"
                />
                <div className="w-5 h-5 bg-paper border-2 border-paper-line rounded transition-colors peer-checked:bg-oxblood peer-checked:border-oxblood group-hover:border-oxblood/50"></div>
                <div className="absolute inset-0 flex items-center justify-center text-paper opacity-0 peer-checked:opacity-100 transition-opacity">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-body font-bold text-ink">Post Anonymously</span>
                <span className="text-xs font-body text-ink-soft">
                  Your real profile will be hidden. You will appear as &quot;Anonymous Reader&quot;.
                </span>
              </div>
            </label>
          </div>

          {/* Actions */}
          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg font-body font-medium text-ink-soft hover:text-ink hover:bg-paper-dark transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="btn btn-primary px-6 py-2.5 flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Posting...
                </>
              ) : (
                "Create Topic"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
