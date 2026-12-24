"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useStalls } from "@/hooks";
import { MapPin, BookOpen, ShieldCheck, ArrowRight } from "lucide-react";

export function StallsPreviewSection() {
  const { data, isLoading: loading } = useStalls();
  const stalls = data?.exchangePoints || [];

  return (
    <section className="section-standard">
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left info column */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <Eyebrow className="mb-2 sm:mb-3">Physical Drop-Off Network</Eyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-ink leading-tight mb-3 sm:mb-5">
              Swap locally at verified community book stalls.
            </h2>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed mb-5 sm:mb-6">
              Don’t want to wait for mail delivery? Drop off your read volumes and pick up
              reserved titles directly at registered neighborhood cafes, libraries, and book kiosks.
            </p>

            <div className="flex flex-col gap-2.5 sm:gap-3.5 mb-6 sm:mb-8 w-full">
              <div className="flex items-start gap-3 text-xs sm:text-sm text-ink-soft">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-moss shrink-0 mt-0.5" />
                <span>Every stall is host-verified and managed by local book caretakers.</span>
              </div>
              <div className="flex items-start gap-3 text-xs sm:text-sm text-ink-soft">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-brass shrink-0 mt-0.5" />
                <span>Instant neighborhood handoffs without packaging or postage costs.</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <Button href="/stalls" variant="primary" className="w-full sm:w-auto justify-center">
                <span>Explore Stalls Map</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                href="/exchange-points/new"
                variant="ghost"
                className="w-full sm:w-auto justify-center bg-paper-card/80 border-paper-line hover:border-ink hover:bg-paper-dark"
              >
                <span>Propose a Local Stall</span>
              </Button>
            </div>
          </div>

          {/* Right stalls list cards */}
          <div className="lg:col-span-7">
            <div className="bg-paper-card border border-paper-line rounded-lg p-4 sm:p-7 md:p-8 shadow-card">
              <div className="flex items-center justify-between border-b border-dashed border-paper-line pb-3 sm:pb-4 mb-4 sm:mb-6">
                <span className="font-mono text-[11px] sm:text-xs uppercase font-bold text-ink tracking-wider">
                  Active Exchange Stalls
                </span>
                <span className="font-mono text-[11px] sm:text-xs text-moss shrink-0">
                  ● Real-time Network
                </span>
              </div>

              {loading ? (
                <div className="space-y-3 sm:space-y-4">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-16 sm:h-20 bg-paper-dark/50 rounded animate-pulse" />
                  ))}
                </div>
              ) : stalls.length === 0 ? (
                <div className="p-6 sm:p-8 text-center bg-paper border border-dashed border-paper-line rounded-md">
                  <MapPin className="w-7 h-7 sm:w-8 sm:h-8 text-ink-soft mx-auto mb-2 opacity-60" />
                  <p className="text-xs sm:text-sm font-display font-semibold text-ink mb-1">
                    No physical stalls currently in your area
                  </p>
                  <p className="text-[11px] sm:text-xs text-ink-soft mb-3 sm:mb-4">
                    Be the first community member to register a local exchange stall.
                  </p>
                  <Button href="/exchange-points/new" variant="moss" size="sm">
                    Register Community Stall
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  {stalls.slice(0, 4).map((stall) => (
                    <div
                      key={stall._id}
                      className="p-3.5 sm:p-4 bg-paper rounded border border-paper-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-ink/50 transition-colors"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h4 className="font-display font-bold text-sm sm:text-base text-ink">
                            {stall.name}
                          </h4>
                          {stall.isVerified && (
                            <Badge variant="moss" size="sm" className="shrink-0">
                              Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs font-mono text-ink-soft mt-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-oxblood shrink-0" />
                          <span className="truncate">{stall.address}, {stall.city}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-start gap-4 text-xs font-mono shrink-0 pt-2 sm:pt-0 border-t border-paper-line/40 sm:border-0">
                        <span className="text-brass font-bold flex items-center gap-1 bg-brass/10 px-2 py-1 rounded">
                          <BookOpen className="w-3.5 h-3.5" />
                          {stall.activeBooksCount || 0} books
                        </span>
                        <Link
                          href={`/exchange-points/${stall._id}`}
                          className="text-oxblood font-semibold hover:underline"
                        >
                          View Stall →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
