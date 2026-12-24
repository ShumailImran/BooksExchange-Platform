"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { StallItem } from "./StallsMapCanvas";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { X, Clock, MapPin, CheckCircle2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface StallDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  stall: StallItem | null;
  onSelectStallAction?: (stall: StallItem) => void;
}

export function StallDrawer({
  isOpen,
  onClose,
  stall,
  onSelectStallAction,
}: StallDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!stall) return null;

  const isOpenNow = stall.status === "open";
  const hours = stall.openingHours || {
    weekday: "10:00 — 20:00",
    saturday: "10:00 — 21:00",
    sunday: "12:00 — 19:00",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Sliding Drawer Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[440px] bg-paper-card border-l border-paper-line shadow-2xl p-6 sm:p-8 overflow-y-auto flex flex-col justify-between"
            aria-label="Stall details record"
          >
            <div>
              {/* Close Button */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 border border-paper-line rounded-[3px] bg-paper hover:bg-paper-dark/60 text-ink flex items-center justify-center transition-colors"
                  aria-label="Close details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Eyebrow & Title */}
              <div className="mt-2">
                <Eyebrow className="mb-2">Stall Record</Eyebrow>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink leading-tight">
                  {stall.name}
                </h2>
                <p className="font-body text-xs sm:text-sm text-ink-soft mt-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-oxblood shrink-0" />
                  <span>{stall.address}, {stall.city}</span>
                </p>
              </div>

              {/* Hours Table */}
              <div className="my-6 py-4 border-y border-dashed border-paper-line space-y-2.5 font-mono text-xs">
                <div className="flex items-center gap-1.5 text-ink font-bold uppercase tracking-wider mb-3">
                  <Clock className="w-3.5 h-3.5 text-moss" />
                  <span>Operating Schedule</span>
                </div>

                <div className="flex justify-between text-ink-soft">
                  <span>Monday — Friday</span>
                  <strong className="text-ink font-semibold">{hours.weekday}</strong>
                </div>
                <div className="flex justify-between text-ink-soft">
                  <span>Saturday</span>
                  <strong className="text-ink font-semibold">{hours.saturday}</strong>
                </div>
                <div className="flex justify-between text-ink-soft">
                  <span>Sunday</span>
                  <strong className="text-ink font-semibold">{hours.sunday}</strong>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-dotted border-paper-line">
                  <span className="uppercase tracking-wider">Current Status</span>
                  <strong className={isOpenNow ? "text-moss" : "text-oxblood"}>
                    {isOpenNow ? "● Open now" : "● Busy / Closed"}
                  </strong>
                </div>
              </div>

              {/* Archival Notes Banner */}
              <div className="p-4 bg-moss/[0.08] border-l-4 border-moss rounded-r-[3px] text-xs font-body text-ink-soft leading-relaxed">
                {stall.notes ||
                  "This registered community stall supports physical book drop-offs, point-based exchange pickups, and book passport lineage updates."}
              </div>
            </div>

            {/* Actions at Bottom */}
            <div className="mt-8 pt-6 border-t border-paper-line flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  if (onSelectStallAction) {
                    onSelectStallAction(stall);
                  }
                  onClose();
                }}
                className="w-full h-12 bg-oxblood hover:bg-oxblood-dark text-paper font-semibold text-sm rounded-[3px] flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <span>Select This Stall</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>

              {stall.id && (
                <Link
                  href={`/exchange-points/${stall.id}`}
                  className="w-full h-11 border border-paper-line hover:border-ink bg-paper text-ink font-semibold text-xs font-mono uppercase tracking-wider rounded-[3px] flex items-center justify-center gap-2 transition-colors text-center"
                >
                  <span>View Stall Catalogue & Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
