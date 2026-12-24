"use client";

import React from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { PassportCard } from "./PassportCard";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export function HeroSection() {
  return (
    <section className="section-hero relative overflow-hidden">
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Copy & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:col-span-7 flex flex-col items-start"
          >
            <Eyebrow className="mb-3 sm:mb-4">
              Physical Book Swapping & Living Passports
            </Eyebrow>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-bold text-ink leading-[1.12] sm:leading-[1.08] tracking-tight mb-4 sm:mb-6">
              Every book has a story. <br />
              <span className="italic text-oxblood">Now it can prove it.</span>
            </h1>

            <p className="text-sm sm:text-lg text-ink-soft max-w-xl leading-relaxed mb-6 sm:mb-8">
              List physical books you’ve finished, earn points valued by AI, and claim
              new titles from fellow readers or community exchange stalls. Explore the
              permanent book passport inside every cover to uncover its global journey.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <Button href="/books" variant="primary" size="lg" className="w-full sm:w-auto justify-center">
                <span>Browse Catalogue</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                href="#how-it-works"
                variant="ghost"
                size="lg"
                className="w-full sm:w-auto justify-center bg-paper-card/80 border-paper-line hover:border-ink hover:bg-paper-dark"
              >
                <span>How It Works</span>
              </Button>
            </div>
          </motion.div>

          {/* Right Column: Visual Tactile Passport Card */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <PassportCard />
          </div>
        </div>
      </div>
    </section>
  );
}
