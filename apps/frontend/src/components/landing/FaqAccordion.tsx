"use client";

import React, { useState } from "react";
import { HelpCircle, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface FaqItem {
  q: string;
  a: string;
}

interface FaqAccordionProps {
  faqs: FaqItem[];
}

export function FaqAccordion({ faqs }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="space-y-4">
      {faqs.map((faq, i) => {
        const isOpen = openIndex === i;
        return (
          <div
            key={i}
            className={`bg-paper-card border transition-all duration-200 rounded-lg overflow-hidden shadow-sm ${
              isOpen
                ? "border-oxblood/80 shadow-md ring-1 ring-oxblood/20"
                : "border-paper-line hover:border-ink/40"
            }`}
          >
            {/* Clickable Question Header */}
            <button
              onClick={() => toggleFaq(i)}
              className="w-full p-4 sm:p-6 text-left flex items-center justify-between gap-3 cursor-pointer select-none group"
              aria-expanded={isOpen}
            >
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <HelpCircle
                  className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-colors ${
                    isOpen ? "text-oxblood" : "text-ink-soft group-hover:text-oxblood"
                  }`}
                />
                <span className="font-display font-bold text-sm sm:text-lg text-ink group-hover:text-oxblood transition-colors">
                  {faq.q}
                </span>
              </div>

              <motion.div
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="shrink-0 text-ink-soft group-hover:text-oxblood"
              >
                <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.div>
            </button>

            {/* Expandable Answer Body */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 sm:px-6 sm:pb-6 pt-1 border-t border-dashed border-paper-line/60">
                    <p className="text-xs sm:text-base text-ink-soft leading-relaxed pl-6 sm:pl-8">
                      {faq.a}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
