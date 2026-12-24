"use client";

import React from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { motion } from "framer-motion";

export function TestimonialNote() {
  return (
    <section className="section-compact bg-paper-dark border-t border-paper-line">
      <div className="wrap flex flex-col items-center">
        <Eyebrow className="mb-5 sm:mb-8">Reader Marginalia</Eyebrow>

        {/* Taped Marginalia Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          whileHover={{ rotate: 0, scale: 1.01 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative max-w-2xl w-full bg-paper-card border border-paper-line rounded-md p-5 sm:p-10 md:p-12 shadow-tactile cursor-default transform sm:-rotate-1"
        >
          {/* Centered Red Tape Graphic */}
          <div className="absolute -top-3 sm:-top-3.5 left-1/2 -translate-x-1/2 w-14 sm:w-16 h-5 sm:h-6 bg-oxblood/80 border border-oxblood-dark transform -rotate-2 sm:-rotate-3 rounded-sm shadow-sm pointer-events-none" />

          {/* Quote Body */}
          <blockquote className="font-display italic text-base sm:text-xl md:text-2xl text-ink text-center leading-relaxed mb-4 sm:mb-6">
            “Holding a physical book and reading handwritten notes left by three strangers in
            Edinburgh, London, and Berlin gave this novel a soul no digital reader could ever match.”
          </blockquote>

          {/* Attribution */}
          <div className="text-center">
            <span className="font-mono text-[11px] sm:text-xs uppercase tracking-widest text-oxblood font-bold block">
              — Julian Vance, Avid Collector
            </span>
            <span className="font-mono text-[10px] sm:text-[11px] text-ink-soft block mt-0.5 sm:mt-1">
              Verified Reader Pass #00192 • 14 Exchanged Volumes
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
