"use client";

import React, { useState } from "react";
import Image from "next/image";
import { BookOpen, ShieldCheck } from "lucide-react";

interface BookGalleryProps {
  images?: string[];
  title: string;
  author: string;
  condition: string;
}

export function BookGallery({ images, title, author, condition }: BookGalleryProps) {
  const [coverError, setCoverError] = useState(false);

  return (
    <div className="space-y-6">
      {/* Primary 2:3 Cover Showcase */}
      <div className="relative aspect-[2/3] w-full bg-paper-card border border-paper-line rounded-lg overflow-hidden shadow-tactile group">
        <div className="absolute top-0 bottom-0 left-0 w-4 bg-gradient-to-r from-ink/30 via-ink/10 to-transparent z-20 pointer-events-none" />

        {images && images.length > 0 && !coverError ? (
          <Image
            src={images[0]}
            alt={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
            unoptimized={!images[0].includes("cloudinary.com") && !images[0].includes("unsplash.com")}
            onError={() => setCoverError(true)}
          />
        ) : (
          <div className="p-8 text-center flex flex-col items-center justify-center h-full bg-paper-dark/30">
            <BookOpen className="w-12 h-12 text-ink-muted mb-3" />
            <p className="font-display font-bold text-2xl text-ink line-clamp-3">{title}</p>
            <p className="font-display italic text-base text-ink-soft mt-2">by {author}</p>
          </div>
        )}

        {/* Rubber Stamp 1: Condition */}
        <div className="absolute top-4 left-4 z-20">
          <span className="inline-block border-2 border-oxblood text-oxblood font-mono font-bold text-xs uppercase px-2.5 py-1 rounded rotate-[-6deg] bg-paper/90 backdrop-blur-xs tracking-wider shadow-sm">
            Condition: {condition}
          </span>
        </div>

        {/* Rubber Stamp 2: Verified Identity */}
        <div className="absolute bottom-4 right-4 z-20">
          <span className="inline-flex items-center gap-1 border-2 border-moss text-moss font-mono font-bold text-xs uppercase px-3 py-1 rounded rotate-[4deg] bg-paper/90 backdrop-blur-xs tracking-wider shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Copy
          </span>
        </div>
      </div>

      {/* Additional Image Thumbnails */}
      {images && images.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2" role="region" aria-label="Book photos gallery">
          {images.map((img, idx) => (
            <div
              key={idx}
              className="relative w-20 h-24 rounded border border-paper-line bg-paper-card overflow-hidden shrink-0"
            >
              <Image
                src={img}
                alt={`${title} - photo ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
                unoptimized={!img.includes("cloudinary.com") && !img.includes("unsplash.com")}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
