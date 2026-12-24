"use client";

import React from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { FaqAccordion } from "./FaqAccordion";

export const DEFAULT_FAQS = [
  {
    q: "Do I have to pay money to use BooksExchange?",
    a: "No! BooksExchange is built to be 100% free through peer-to-peer swapping. You earn points every time you list a book or hand it off to another reader. Paid point top-ups are purely an optional convenience for readers who want to start claiming books before listing their own.",
  },
  {
    q: "How are point values calculated for books?",
    a: "Our AI valuation model analyzes book condition (New, Like New, Good, Fair, Poor), edition type (Hardcover, Paperback), rarity/scarcity, and page count to assign a fair point value between 15 and 85 points.",
  },
  {
    q: "Do my exchange points ever expire?",
    a: "Never. Your points stay in your reader wallet permanently until you decide to spend them on books.",
  },
  {
    q: "What happens if a book is not as described?",
    a: "Our dispute system with AI condition assessment protects your points. If a book arrives in worse condition than listed, escrowed points are frozen and refunded to you upon review.",
  },
];

export function FaqSection({
  faqs = DEFAULT_FAQS,
}: {
  faqs?: { q: string; a: string }[];
}) {
  return (
    <section id="faq" className="section-standard bg-paper-dark/40 border-t border-paper-line">
      <div className="wrap max-w-4xl">
        <div className="text-center mb-8 sm:mb-12">
          <Eyebrow className="mb-2 sm:mb-3 justify-center">Questions & Answers</Eyebrow>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-ink">
            Frequently Asked Questions
          </h2>
        </div>

        <FaqAccordion faqs={faqs} />
      </div>
    </section>
  );
}
