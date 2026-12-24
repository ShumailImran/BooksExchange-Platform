"use client";

import React, { useState } from "react";
import { useNewBookStore, BookConditionOption } from "@/lib/stores/newBookStore";
import { X } from "lucide-react";

const CONDITIONS: { value: BookConditionOption; label: string; description: string }[] = [
  { value: "New", label: "New", description: "Unread, no marks" },
  { value: "Like New", label: "Like New", description: "Barely used, pristine" },
  { value: "Good", label: "Good", description: "Some wear, fully readable" },
  { value: "Fair", label: "Fair", description: "Noticeable wear" },
  { value: "Poor", label: "Poor", description: "Heavy wear, still readable" },
];

const GENRE_OPTIONS = [
  "Fiction", "Non-Fiction", "Science Fiction", "Fantasy", "Mystery",
  "Thriller", "Romance", "Horror", "Biography", "History", "Science",
  "Philosophy", "Poetry", "Drama", "Self-Help", "Business", "Travel",
  "Art", "Religion", "Children", "Classic", "Other",
];

export function BookFormStep2_Details() {
  const { form, errors, setField } = useNewBookStore();
  const [tagInput, setTagInput] = useState("");

  const toggleGenre = (genre: string) => {
    const updated = form.genre.includes(genre)
      ? form.genre.filter((g) => g !== genre)
      : [...form.genre, genre];
    setField("genre", updated);
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/,$/, "");
      if (newTag && !form.tags.includes(newTag) && form.tags.length < 10) {
        setField("tags", [...form.tags, newTag]);
      }
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setField("tags", form.tags.filter((t) => t !== tag));
  };

  return (
    <div className="space-y-7">
      <div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink mb-1">
          Book Details
        </h2>
        <p className="font-body text-sm text-ink-soft">
          Describe the book and its current physical condition.
        </p>
      </div>

      {/* Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="book-city" className="block font-mono text-xs uppercase tracking-wider text-ink mb-2 font-semibold">
            City <span className="text-oxblood">*</span>
          </label>
          <input
            id="book-city"
            type="text"
            value={form.city}
            onChange={(e) => setField("city", e.target.value)}
            placeholder="e.g. London"
            className={`w-full h-11 px-4 border rounded-[3px] bg-paper font-body text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-oxblood/40 focus:border-oxblood transition-colors ${
              errors.city ? "border-oxblood bg-oxblood/5" : "border-paper-line"
            }`}
          />
          {errors.city && <p className="mt-1 font-mono text-[11px] text-oxblood">{errors.city}</p>}
        </div>
        <div>
          <label htmlFor="book-country" className="block font-mono text-xs uppercase tracking-wider text-ink mb-2 font-semibold">
            Country <span className="text-oxblood">*</span>
          </label>
          <input
            id="book-country"
            type="text"
            value={form.country}
            onChange={(e) => setField("country", e.target.value)}
            placeholder="e.g. United Kingdom"
            className={`w-full h-11 px-4 border rounded-[3px] bg-paper font-body text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-oxblood/40 focus:border-oxblood transition-colors ${
              errors.country ? "border-oxblood bg-oxblood/5" : "border-paper-line"
            }`}
          />
          {errors.country && <p className="mt-1 font-mono text-[11px] text-oxblood">{errors.country}</p>}
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="book-description" className="block font-mono text-xs uppercase tracking-wider text-ink mb-2 font-semibold">
          Description <span className="text-oxblood">*</span>
        </label>
        <textarea
          id="book-description"
          rows={5}
          value={form.description}
          onChange={(e) => setField("description", e.target.value)}
          placeholder="Briefly describe the book — plot, themes, your thoughts on it..."
          className={`w-full px-4 py-3 border rounded-[3px] bg-paper font-body text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-oxblood/40 focus:border-oxblood transition-colors resize-none ${
            errors.description ? "border-oxblood bg-oxblood/5" : "border-paper-line"
          }`}
        />
        <div className="flex justify-between items-center mt-1">
          {errors.description ? (
            <p className="font-mono text-[11px] text-oxblood">{errors.description}</p>
          ) : (
            <span />
          )}
          <span className={`font-mono text-[10px] ${form.description.length < 10 ? "text-oxblood" : "text-ink-muted"}`}>
            {form.description.length} / 5000
          </span>
        </div>
      </div>

      {/* Condition Visual Selector */}
      <div>
        <label className="block font-mono text-xs uppercase tracking-wider text-ink mb-3 font-semibold">
          Condition <span className="text-oxblood">*</span>
        </label>
        {errors.condition && (
          <p className="mb-2 font-mono text-[11px] text-oxblood">{errors.condition}</p>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {CONDITIONS.map(({ value, label, description }) => {
            const isSelected = form.condition === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setField("condition", value)}
                className={`p-3.5 border rounded-[3px] text-left transition-all duration-200 focus:outline-none ${
                  isSelected
                    ? "border-oxblood bg-oxblood/5 ring-1 ring-oxblood/30 shadow-sm"
                    : "border-paper-line bg-paper hover:border-ink/40 hover:bg-paper-dark/30"
                }`}
              >
                <div className={`font-display font-bold text-sm mb-0.5 ${isSelected ? "text-oxblood" : "text-ink"}`}>
                  {label}
                </div>
                <div className="font-mono text-[10px] text-ink-muted leading-tight">
                  {description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Genre Multi-Select Chips */}
      <div>
        <label className="block font-mono text-xs uppercase tracking-wider text-ink mb-3 font-semibold">
          Genre <span className="text-ink-muted font-normal">(pick all that apply)</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {GENRE_OPTIONS.map((genre) => {
            const isSelected = form.genre.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                onClick={() => toggleGenre(genre)}
                className={`px-3 py-1.5 rounded-full font-mono text-[10.5px] uppercase tracking-wider border transition-all ${
                  isSelected
                    ? "bg-oxblood text-paper border-oxblood font-bold"
                    : "bg-transparent border-paper-line text-ink-soft hover:border-ink-soft hover:text-ink"
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tags Input */}
      <div>
        <label htmlFor="book-tags" className="block font-mono text-xs uppercase tracking-wider text-ink mb-2 font-semibold">
          Tags <span className="text-ink-muted font-normal">(optional — press Enter or comma to add)</span>
        </label>
        <div className="flex flex-wrap gap-2 mb-2">
          {form.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-paper border border-paper-line font-mono text-[10.5px] text-ink"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-ink-muted hover:text-oxblood transition-colors"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}
        </div>
        <input
          id="book-tags"
          type="text"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleTagKeyDown}
          placeholder="e.g. mystery, Barcelona, gothic..."
          disabled={form.tags.length >= 10}
          className="w-full h-11 px-4 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-oxblood/40 focus:border-oxblood transition-colors disabled:opacity-50"
        />
      </div>
    </div>
  );
}
