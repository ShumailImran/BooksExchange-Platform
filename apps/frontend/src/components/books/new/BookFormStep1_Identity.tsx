"use client";

import React from "react";
import { useNewBookStore } from "@/lib/stores/newBookStore";

const LANGUAGES = [
  "English", "Urdu", "Arabic", "French", "Spanish",
  "German", "Chinese", "Japanese", "Russian", "Hindi", "Other",
];

export function BookFormStep1_Identity() {
  const { form, errors, setField } = useNewBookStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink mb-1">
          Book Identity
        </h2>
        <p className="font-body text-sm text-ink-soft">
          Enter the core bibliographic details of the book you are listing.
        </p>
      </div>

      {/* Title */}
      <div>
        <label htmlFor="book-title" className="block font-mono text-xs uppercase tracking-wider text-ink mb-2 font-semibold">
          Title <span className="text-oxblood">*</span>
        </label>
        <input
          id="book-title"
          type="text"
          value={form.title}
          onChange={(e) => setField("title", e.target.value)}
          placeholder="e.g. The Shadow of the Wind"
          className={`w-full h-11 px-4 border rounded-[3px] bg-paper font-body text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-oxblood/40 focus:border-oxblood transition-colors ${
            errors.title ? "border-oxblood bg-oxblood/5" : "border-paper-line"
          }`}
        />
        {errors.title && (
          <p className="mt-1 font-mono text-[11px] text-oxblood">{errors.title}</p>
        )}
      </div>

      {/* Author */}
      <div>
        <label htmlFor="book-author" className="block font-mono text-xs uppercase tracking-wider text-ink mb-2 font-semibold">
          Author <span className="text-oxblood">*</span>
        </label>
        <input
          id="book-author"
          type="text"
          value={form.author}
          onChange={(e) => setField("author", e.target.value)}
          placeholder="e.g. Carlos Ruiz Zafón"
          className={`w-full h-11 px-4 border rounded-[3px] bg-paper font-body text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-oxblood/40 focus:border-oxblood transition-colors ${
            errors.author ? "border-oxblood bg-oxblood/5" : "border-paper-line"
          }`}
        />
        {errors.author && (
          <p className="mt-1 font-mono text-[11px] text-oxblood">{errors.author}</p>
        )}
      </div>

      {/* Language + Published Year */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="book-language" className="block font-mono text-xs uppercase tracking-wider text-ink mb-2 font-semibold">
            Language
          </label>
          <select
            id="book-language"
            value={form.language}
            onChange={(e) => setField("language", e.target.value)}
            className="w-full h-11 px-4 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink focus:outline-none focus:ring-1 focus:ring-oxblood/40 focus:border-oxblood transition-colors"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="book-year" className="block font-mono text-xs uppercase tracking-wider text-ink mb-2 font-semibold">
            Published Year
          </label>
          <input
            id="book-year"
            type="number"
            min="1000"
            max={new Date().getFullYear()}
            value={form.publishedYear}
            onChange={(e) => setField("publishedYear", e.target.value)}
            placeholder={`e.g. 2001`}
            className={`w-full h-11 px-4 border rounded-[3px] bg-paper font-body text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-oxblood/40 focus:border-oxblood transition-colors ${
              errors.publishedYear ? "border-oxblood bg-oxblood/5" : "border-paper-line"
            }`}
          />
          {errors.publishedYear && (
            <p className="mt-1 font-mono text-[11px] text-oxblood">{errors.publishedYear}</p>
          )}
        </div>
      </div>
    </div>
  );
}
