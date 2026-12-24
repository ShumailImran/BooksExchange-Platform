"use client";

import React from "react";
import { Badge } from "@/components/ui/Badge";
import { Bookmark } from "lucide-react";
import { motion } from "framer-motion";

export function PassportCard() {
  return (
    <div className="relative w-full max-w-[460px] mx-auto min-h-[380px] sm:min-h-[440px] flex items-center justify-center">
      {/* Layered Backdrop Sheet */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="absolute inset-0 bg-paper-dark border border-paper-line rounded-lg scale-[0.98] transform rotate-1 sm:rotate-4 pointer-events-none"
      />

      {/* Main Tactile Passport Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        whileHover={{ rotate: -1, y: -3, transition: { duration: 0.2 } }}
        className="relative z-10 w-full bg-paper-card border border-paper-line rounded-lg p-4 sm:p-7 shadow-tactile cursor-default transform sm:-rotate-2"
      >
        {/* Top Bar: Serial & Archival Token */}
        <div className="flex justify-between items-start border-b border-dashed border-paper-line pb-3 sm:pb-3.5 mb-3.5 sm:mb-4">
          <div>
            <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-widest text-ink-soft block">
              Official Book Passport
            </span>
            <span className="font-mono text-[11px] sm:text-xs font-bold text-ink mt-0.5 block">
              Copy No. #008492-BX
            </span>
          </div>

          {/* Archival Token Visual Emblem */}
          <div className="w-11 h-11 sm:w-14 sm:h-14 bg-ink p-1.5 rounded-sm flex items-center justify-center shadow-inner shrink-0">
            <Bookmark className="w-5 h-5 sm:w-7 sm:h-7 text-paper" />
          </div>
        </div>

        {/* Book Details */}
        <div className="mb-3.5 sm:mb-4">
          <h3 className="font-display font-bold text-xl sm:text-2xl text-ink leading-snug">
            The Shadow of the Wind
          </h3>
          <p className="font-display italic text-xs sm:text-sm text-ink-soft mt-0.5">
            Carlos Ruiz Zafón • 1st Ed. Vintage Hardcover
          </p>
          <div className="flex items-center gap-2 mt-2 sm:mt-2.5">
            <Badge variant="moss" size="sm">
              Condition: Like New
            </Badge>
            <Badge variant="brass" size="sm">
              AI Valued: 45 pts
            </Badge>
          </div>
        </div>

        {/* Travel Timeline Ledger */}
        <div className="pt-3 sm:pt-3.5 border-t border-dashed border-paper-line">
          <span className="font-mono text-[10px] sm:text-[10.5px] uppercase tracking-wider text-ink-soft block mb-1.5 sm:mb-2 font-bold">
            Reader Provenance Log
          </span>
          <div className="flex flex-col text-[11px] sm:text-xs font-mono">
            <div className="flex justify-between items-center py-1 sm:py-1.5 border-b border-dotted border-paper-line">
              <span className="font-bold text-ink">Edinburgh, UK</span>
              <span className="text-ink-soft">Marcus H. • Oct 2025</span>
            </div>
            <div className="flex justify-between items-center py-1 sm:py-1.5 border-b border-dotted border-paper-line">
              <span className="font-bold text-ink">Boston, MA</span>
              <span className="text-ink-soft">Elena R. • Jan 2026</span>
            </div>
            <div className="flex justify-between items-center py-1 sm:py-1.5">
              <span className="font-bold text-oxblood">Berlin Stall #4</span>
              <span className="text-moss font-semibold">● Ready for Swap</span>
            </div>
          </div>
        </div>

        {/* Postal Rubber Stamp 1: Verified */}
        <motion.div
          initial={{ opacity: 0, scale: 1.4, rotate: 20 }}
          animate={{ opacity: 1, scale: 1, rotate: 12 }}
          transition={{ delay: 0.6, duration: 0.4, ease: "easeOut" }}
          className="absolute -top-2.5 -right-2 sm:-top-4 sm:-right-4 z-20 w-18 h-18 sm:w-24 sm:h-24 rounded-full border-2 border-oxblood text-oxblood font-mono text-[8px] sm:text-[10px] font-bold uppercase tracking-wider flex items-center justify-center text-center p-1.5 sm:p-2 mix-blend-multiply bg-paper-card/60 backdrop-blur-[1px] pointer-events-none shadow-sm"
        >
          <div className="absolute inset-1 sm:inset-1.5 border border-oxblood rounded-full pointer-events-none" />
          <span>Verified Provenance</span>
        </motion.div>

        {/* Postal Rubber Stamp 2: Archival Verified */}
        <motion.div
          initial={{ opacity: 0, scale: 1.4, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: -8 }}
          transition={{ delay: 0.8, duration: 0.4, ease: "easeOut" }}
          className="absolute -bottom-2.5 left-2 sm:-bottom-3 sm:-left-3 z-20 w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-dashed border-moss text-moss font-mono text-[8px] sm:text-[9px] font-bold uppercase tracking-wide flex items-center justify-center text-center p-1 mix-blend-multiply bg-paper/90 pointer-events-none shadow-sm"
        >
          <span>Archival Verified</span>
        </motion.div>
      </motion.div>
    </div>
  );
}
