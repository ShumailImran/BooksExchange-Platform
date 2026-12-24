"use client";

import React from "react";
import Link from "next/link";
import { Layers, BookOpen, Plus } from "lucide-react";
import type { ListingsTab } from "./ListingsFilterBar";

interface ListingsEmptyStateProps {
  tab: ListingsTab;
}

export function ListingsEmptyState({ tab }: ListingsEmptyStateProps) {
  if (tab === "listed") {
    return (
      <div
        role="tabpanel"
        id="panel-listed"
        aria-labelledby="tab-listed"
        className="bg-paper-card border border-dashed border-paper-line rounded-lg p-12 text-center"
      >
        <Layers className="w-12 h-12 text-ink-muted mx-auto mb-4" aria-hidden="true" />
        <h4 className="font-display font-bold text-xl text-ink mb-2">
          No Active Listings
        </h4>
        <p className="font-body text-ink-soft mb-6 max-w-md mx-auto">
          You don't have any active books listed for exchange right now.
        </p>
        <Link
          href="/books/new"
          className="btn btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          List Your First Book
        </Link>
      </div>
    );
  }

  return (
    <div
      role="tabpanel"
      id="panel-acquired"
      aria-labelledby="tab-acquired"
      className="bg-paper-card border border-dashed border-paper-line rounded-lg p-12 text-center"
    >
      <BookOpen className="w-12 h-12 text-ink-muted mx-auto mb-4" aria-hidden="true" />
      <h4 className="font-display font-bold text-xl text-ink mb-2">
        No Acquired Books
      </h4>
      <p className="font-body text-ink-soft mb-6 max-w-md mx-auto">
        You haven't acquired any books from the exchange yet. Start browsing the
        catalogue to find your next read!
      </p>
      <Link
        href="/books"
        className="btn btn-secondary inline-flex items-center gap-2"
      >
        Browse Catalogue
      </Link>
    </div>
  );
}
