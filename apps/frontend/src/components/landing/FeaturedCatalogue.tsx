"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { BookCard } from "@/components/books/BookCard";
import { useBooks } from "@/hooks";
import { ArrowRight, BookX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { motion, AnimatePresence } from "framer-motion";

export function FeaturedCatalogue() {
  const { books, isLoading: loading, isError, error: err, refetch } = useBooks({
    limit: 4,
    status: "Available",
    sort: "recent",
  });
  const error = isError ? (err as any)?.message || "Failed to load featured books." : null;

  return (
    <section className="section-standard bg-paper-dark/60 border-y border-paper-line">
      <div className="wrap">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div>
            <Eyebrow className="mb-2 sm:mb-3">Live Catalogue</Eyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-ink">
              Recent Physical Volumes Available
            </h2>
          </div>

          <Link
            href="/books"
            className="inline-flex items-center gap-1.5 font-body font-semibold text-xs sm:text-sm text-oxblood hover:text-oxblood-dark transition-colors group shrink-0"
          >
            <span>View Complete Catalogue</span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Content State with Framer Motion */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-paper-card border border-paper-line rounded-lg p-2.5 sm:p-4 h-[280px] sm:h-[380px] animate-pulse flex flex-col justify-between"
              >
                <div className="w-full aspect-[2/3] bg-paper-dark rounded-sm mb-2 sm:mb-4" />
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="h-3 sm:h-4 bg-paper-dark rounded w-3/4" />
                  <div className="h-2.5 sm:h-3 bg-paper-dark rounded w-1/2" />
                </div>
                <div className="h-3 sm:h-4 bg-paper-dark rounded w-1/3 mt-2 sm:mt-4" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center bg-paper-card border border-dashed border-oxblood/40 rounded-lg max-w-lg mx-auto">
            <p className="text-sm font-mono text-oxblood mb-3">{error}</p>
            <Button
              onClick={() => refetch()}
              variant="ghost"
              size="sm"
            >
              Retry Loading
            </Button>
          </div>
        ) : books.length === 0 ? (
          <div className="p-8 sm:p-12 text-center bg-paper-card border border-dashed border-paper-line rounded-lg max-w-md mx-auto flex flex-col items-center">
            <BookX className="w-10 h-10 sm:w-12 sm:h-12 text-ink-muted mb-3 sm:mb-4" />
            <h3 className="font-display font-bold text-base sm:text-lg text-ink mb-1.5 sm:mb-2">
              No physical books available right now
            </h3>
            <p className="text-xs sm:text-sm text-ink-soft mb-5 sm:mb-6">
              Be the first reader to list a volume and earn points to kickstart the exchange.
            </p>
            <Button href="/books/new" variant="primary" size="sm">
              List the First Volume
            </Button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6"
          >
            <AnimatePresence>
              {books.map((book) => (
                <motion.div
                  key={book._id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                >
                  <BookCard book={book} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
