import React from "react";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PlusCircle } from "lucide-react";

export function HowStallsWorkSection() {
  const steps = [
    {
      num: "01",
      title: "Choose a stall",
      description:
        "Pick a location that works for both readers. Each stall has its own host caretaker, availability, and operating hours.",
    },
    {
      num: "02",
      title: "Confirm the handoff",
      description:
        "Bring the physical book to the selected stall. Your exchange is logged instantaneously in the book passport.",
    },
    {
      num: "03",
      title: "Leave a trace",
      description:
        "Once complete, the book's reader journey is updated, points are settled into your wallet, and the next chapter of its archive begins.",
    },
  ];

  return (
    <section className="mt-16 sm:mt-20 pt-12 sm:pt-16 border-t border-paper-line">
      <Eyebrow className="mb-3">How Stalls Work</Eyebrow>
      <h2 className="font-display font-bold text-3xl sm:text-4xl text-ink mb-8 leading-tight">
        A simpler handoff for readers.
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((step) => (
          <article
            key={step.num}
            className="p-6 sm:p-7 border border-paper-line rounded-lg bg-paper-card shadow-card hover:shadow-tactile transition-all duration-200"
          >
            <div className="font-display font-bold text-3xl sm:text-4xl text-brass mb-3 select-none">
              {step.num}
            </div>
            <h3 className="font-display font-bold text-xl text-ink mb-2">
              {step.title}
            </h3>
            <p className="font-body text-xs sm:text-sm text-ink-soft leading-relaxed">
              {step.description}
            </p>
          </article>
        ))}
      </div>

      {/* Community Host Banner */}
      <div className="mt-8 p-6 sm:p-8 rounded-lg border border-dashed border-paper-line bg-paper-card/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xs">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-moss font-bold block mb-1">
            Host a Community Handoff Hub
          </span>
          <h3 className="font-display font-bold text-xl sm:text-2xl text-ink leading-tight">
            Have a bookshop, café, or community space?
          </h3>
          <p className="font-body text-xs sm:text-sm text-ink-soft mt-1.5 max-w-xl">
            Register an official BooksExchange stall in your area. Verified stalls provide secure physical drop-offs and appear live on the interactive reader network map.
          </p>
        </div>

        <Link
          href="/exchange-points/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[3px] bg-ink hover:bg-oxblood text-paper font-mono text-xs uppercase tracking-wider font-bold transition-colors shrink-0 shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Register Stall</span>
        </Link>
      </div>
    </section>
  );
}
