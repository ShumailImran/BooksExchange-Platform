"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Bell, Menu, ExternalLink } from "lucide-react";

interface AdminTopbarProps {
  title?: string;
  onOpenMobile?: () => void;
}

export function AdminTopbar({ title = "Dashboard", onOpenMobile }: AdminTopbarProps) {
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const now = new Date();
    const formatted = now.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "short",
    });
    setCurrentDate(formatted);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-6 sm:px-8 py-4 bg-paper/95 backdrop-blur-sm border-b border-paper-line">
      {/* Left: Mobile Toggle & Title */}
      <div className="flex items-center gap-3">
        {onOpenMobile && (
          <button
            onClick={onOpenMobile}
            className="md:hidden p-1.5 rounded border border-paper-line text-ink hover:text-oxblood"
            aria-label="Toggle navigation drawer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div>
          <div className="font-mono text-[11px] tracking-wider uppercase text-moss font-bold flex items-center gap-2">
            <span className="w-3.5 h-[1.5px] bg-moss inline-block" />
            {currentDate || "Admin Console"}
          </div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-ink leading-tight">
            {title}
          </h1>
        </div>
      </div>

      {/* Right: Search, Storefront Link, Bell */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative hidden sm:block w-48 lg:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-muted" />
          <input
            type="text"
            placeholder="Search reports, users, IDs..."
            className="w-full bg-paper-card border border-paper-line rounded py-1.5 pl-8 pr-3 text-xs font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-oxblood/60"
          />
        </div>

        <Link
          href="/books"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-paper-line bg-paper-card hover:bg-paper-dark/50 text-ink text-xs font-mono font-medium transition-colors"
          title="Browse the book catalogue as a reader"
        >
          <span>Storefront</span>
          <ExternalLink className="w-3 h-3 text-ink-muted" />
        </Link>

        <button
          type="button"
          className="relative w-8 h-8 rounded border border-paper-line bg-paper-card hover:bg-paper-dark/50 flex items-center justify-center text-ink transition-colors"
          aria-label="View administrative notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-oxblood" />
        </button>
      </div>
    </header>
  );
}
