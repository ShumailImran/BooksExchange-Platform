import React from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { BookOpen, Coins, MapPin, Compass } from "lucide-react";

export function HowItWorksLedger() {
  const steps = [
    {
      num: "01",
      icon: BookOpen,
      title: "List & Register Book Passport",
      desc: "Add your physical book in seconds. Our system creates a permanent archival passport to track its provenance and reader journey.",
    },
    {
      num: "02",
      icon: Coins,
      title: "Receive Fair AI Point Valuation",
      desc: "Our valuation model grades your book's condition, edition, and demand to credit points to your account upon listing or swap completion.",
    },
    {
      num: "03",
      icon: MapPin,
      title: "Handoff at Community Stalls or via Direct Post",
      desc: "Drop the book off at one of our verified physical exchange stalls or ship it directly to a fellow reader with tracked handoff verification.",
    },
    {
      num: "04",
      icon: Compass,
      title: "Watch the Journey Unfold Over Time",
      desc: "Whenever another reader receives the book, they log notes and city stops. Watch your book travel across continents through living timelines.",
    },
  ];

  return (
    <section id="how-it-works" className="section-standard">
      <div className="wrap">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <Eyebrow className="mb-2 sm:mb-3">The Exchange Protocol</Eyebrow>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-ink leading-tight">
            How BooksExchange works in four simple ledger entries.
          </h2>
        </div>

        {/* Ledger Table Container */}
        <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden shadow-card">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className={`p-4 sm:p-7 md:p-8 ${
                  idx < steps.length - 1 ? "border-b border-dashed border-paper-line" : ""
                } hover:bg-paper-dark/30 transition-colors flex flex-col md:grid md:grid-cols-12 gap-2.5 sm:gap-4 md:gap-6 md:items-center`}
              >
                {/* Step Number & Icon */}
                <div className="flex items-center gap-3 sm:gap-4 md:col-span-2 shrink-0">
                  <span className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-paper-line select-none">
                    {step.num}
                  </span>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-sm bg-paper-dark border border-paper-line flex items-center justify-center text-ink shrink-0">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-moss" />
                  </div>
                  {/* On mobile, show title inline for compact layout */}
                  <h3 className="md:hidden font-display font-bold text-base text-ink">
                    {step.title}
                  </h3>
                </div>

                {/* Step Title on Desktop */}
                <div className="hidden md:block md:col-span-4">
                  <h3 className="font-display font-bold text-lg lg:text-xl text-ink">
                    {step.title}
                  </h3>
                </div>

                {/* Step Description */}
                <div className="md:col-span-6 pl-11 md:pl-0">
                  <p className="text-xs sm:text-sm md:text-base text-ink-soft leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
