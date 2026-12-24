"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { IBook } from "@/types";
import { Pencil, Trash2 } from "lucide-react";

interface BookCardProps {
  book: IBook;
  onEdit?: (book: IBook) => void;
  onDelete?: (book: IBook) => void;
}

const PALETTE = [
  "#4d5a43", // moss olive
  "#6d6750", // sage brass
  "#4e4543", // deep vintage charcoal
  "#75655b", // warm leather
  "#536556", // evergreen
  "#6b594b", // parchment umber
  "#5e5960", // dusk plum
  "#646354", // archival stone
];

function getCoverColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PALETTE.length;
  return PALETTE[index];
}

export function BookCard({ book, onEdit, onDelete }: BookCardProps) {
  let ownerLocation = "Community Hub";
  if (book.location?.city) {
    ownerLocation = book.location.city;
  }

  const [imgError, setImgError] = useState(false);
  const coverImage =
    !imgError && book.images && book.images.length > 0 && book.images[0] ? book.images[0] : null;
  const isOptimizedHost = coverImage
    ? coverImage.includes("cloudinary.com") || coverImage.includes("unsplash.com")
    : false;

  const bgTone = getCoverColor(book.title + book.author);
  const tag = book.status === "Available" ? "Available" : book.status;

  return (
    <article className="min-w-0 group flex flex-col">
      <Link
        href={`/books/${book._id}`}
        aria-label={`Open ${book.title}`}
        className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-oxblood rounded-sm"
      >
        {/* Cover Container with 2:3 ratio, tactile shadow, and isolated stacking context */}
        <div className="relative aspect-[2/3] mb-3 overflow-hidden rounded-[2px] bg-paper-dark shadow-[0_6px_14px_rgba(38,42,34,0.12)] group-hover:-translate-y-1 group-hover:shadow-[0_12px_22px_rgba(38,42,34,0.18)] transition-all duration-200 isolate">
          {coverImage ? (
            <div className="relative w-full h-full">
              <Image
                src={coverImage}
                alt={book.title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover"
                unoptimized={!isOptimizedHost}
                onError={() => setImgError(true)}
              />
              {/* Subtle top/bottom gradient overlay for readability of badges */}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-black/30 pointer-events-none" />
            </div>
          ) : (
            <div
              className="absolute inset-0 flex flex-col justify-end p-4 sm:p-5 overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${bgTone}, #3f4739 58%, #705845)`,
              }}
            >
              {/* Inner ambient shadows and highlights */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/25 pointer-events-none" />

              {/* Central Seal Circle */}
              <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-24 sm:h-24 rounded-full border border-paper/40 shadow-[0_0_0_8px_rgba(243,231,201,0.05)] pointer-events-none" />

              {/* Simulated Embossed Cover Title */}
              <span className="relative z-10 text-paper font-display font-bold text-sm sm:text-lg leading-tight line-clamp-2 sm:line-clamp-3 mb-2 sm:mb-4 max-w-[90%] drop-shadow-sm">
                {book.title}
              </span>
              <span className="relative z-10 text-paper/80 font-mono text-[8px] sm:text-[9px] uppercase tracking-wider truncate">
                {book.author}
              </span>
            </div>
          )}

          {/* Left Spine Shadow */}
          <span className="absolute z-10 left-0 top-0 bottom-0 w-2.5 sm:w-3 bg-gradient-to-r from-black/50 via-black/15 to-transparent pointer-events-none" />

          {/* Postal Rubber Stamp Badge */}
          <span className="absolute z-10 right-1.5 sm:right-2 top-2 sm:top-3 px-1.5 sm:px-2 py-0.5 sm:py-1 border-[1.5px] border-oxblood text-oxblood bg-paper/90 backdrop-blur-[1px] font-mono font-bold text-[8px] sm:text-[9px] uppercase tracking-wider transform rotate-[8deg] shadow-sm select-none">
            {tag}
          </span>

          {/* Condition Pill */}
          {book.condition && (
            <span className="absolute z-10 left-1.5 sm:left-2.5 bottom-1.5 sm:bottom-2.5 px-1.5 sm:px-2 py-0.5 bg-moss text-paper font-mono font-bold text-[8px] sm:text-[9px] uppercase tracking-wider rounded-[2px] shadow-sm select-none">
              {book.condition}
            </span>
          )}
        </div>
      </Link>

      {/* Book Info Section */}
      <div className="px-0.5 flex flex-col flex-1 justify-between">
        <div>
          <h2 className="font-display font-semibold text-sm sm:text-lg text-ink leading-snug line-clamp-1 group-hover:text-oxblood transition-colors">
            <Link href={`/books/${book._id}`}>{book.title}</Link>
          </h2>
          <p className="font-body text-ink-soft text-[11px] sm:text-sm mt-0.5 mb-1.5 sm:mb-2 line-clamp-1">
            {book.author}
          </p>
        </div>

        <div className="pt-1.5 sm:pt-2 border-t border-dashed border-paper-line/70 flex items-center justify-between gap-1.5 text-xs">
          <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-ink-muted truncate max-w-[80px] sm:max-w-[120px]">
            {ownerLocation}
          </span>
          <span className="font-mono font-bold text-[11px] sm:text-sm text-brass shrink-0">
            {book.pointValue} pts
          </span>
        </div>

        {(onEdit || onDelete) && (
          <div className="mt-2.5 pt-2 border-t border-paper-line flex items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onEdit(book);
                }}
                className="flex-1 py-1.5 px-2 bg-paper border border-paper-line hover:border-oxblood/60 hover:text-oxblood rounded text-ink font-mono text-[11px] uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Pencil className="w-3 h-3 text-ink-muted group-hover:text-oxblood" />
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete(book);
                }}
                className="flex-1 py-1.5 px-2 bg-paper border border-paper-line hover:border-oxblood hover:bg-oxblood/10 rounded text-ink-muted hover:text-oxblood font-mono text-[11px] uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                title="Delete listing from catalogue"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
