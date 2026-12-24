"use client";

import React from "react";
import { CheckCircle } from "lucide-react";

interface BookFormStepperProps {
  currentStep: number;
}

const STEPS = [
  { num: 1, label: "Identity" },
  { num: 2, label: "Details" },
  { num: 3, label: "Images" },
  { num: 4, label: "Review" },
];

export function BookFormStepper({ currentStep }: BookFormStepperProps) {
  return (
    <div className="flex items-center justify-between w-full mb-10 sm:mb-12 relative">
      {/* Connecting line behind steps */}
      <div className="absolute top-4 left-0 right-0 h-[1.5px] bg-paper-line z-0" />
      <div
        className="absolute top-4 left-0 h-[1.5px] bg-oxblood z-0 transition-all duration-500"
        style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
      />

      {STEPS.map((step) => {
        const isCompleted = currentStep > step.num;
        const isActive = currentStep === step.num;

        return (
          <div key={step.num} className="flex flex-col items-center gap-2 z-10">
            <div
              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                isCompleted
                  ? "bg-oxblood border-oxblood text-paper"
                  : isActive
                  ? "bg-paper border-oxblood text-oxblood shadow-[0_0_0_4px_rgba(166,54,42,0.12)]"
                  : "bg-paper border-paper-line text-ink-muted"
              }`}
            >
              {isCompleted ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <span className="font-mono text-xs font-bold">{step.num}</span>
              )}
            </div>
            <span
              className={`font-mono text-[10px] uppercase tracking-wider hidden sm:block ${
                isActive ? "text-oxblood font-bold" : isCompleted ? "text-ink" : "text-ink-muted"
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
