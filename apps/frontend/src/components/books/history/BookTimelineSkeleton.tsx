import React from "react";

export function BookTimelineSkeleton() {
  return (
    <div className="bg-paper min-h-screen py-10 animate-pulse">
      <div className="wrap max-w-4xl mx-auto px-4">
        {/* Header skeleton */}
        <div className="h-4 w-28 bg-paper-dark rounded mb-6" />
        <div className="h-8 w-64 bg-paper-dark rounded mb-3" />
        <div className="h-4 w-96 bg-paper-dark/60 rounded mb-12" />

        {/* Timeline nodes skeleton */}
        <div className="space-y-8 pl-6 border-l-2 border-paper-line relative">
          {[1, 2, 3].map((i) => (
            <div key={i} className="relative">
              <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-paper-dark border-2 border-paper" />
              <div className="bg-paper-card border border-paper-line rounded-2xl p-6 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="h-5 w-40 bg-paper-dark rounded" />
                  <div className="h-4 w-24 bg-paper-dark/60 rounded" />
                </div>
                <div className="h-4 w-full bg-paper-dark/50 rounded" />
                <div className="h-4 w-3/4 bg-paper-dark/50 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
