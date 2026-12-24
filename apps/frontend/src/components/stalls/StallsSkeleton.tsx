import React from "react";

export function StallsSkeleton() {
  return (
    <div className="bg-paper min-h-screen py-10 animate-pulse">
      <div className="wrap section-standard max-w-6xl mx-auto px-4 space-y-8">
        {/* Hero skeleton */}
        <div className="space-y-3">
          <div className="h-4 w-32 bg-paper-dark rounded" />
          <div className="h-10 w-96 bg-paper-dark rounded-lg" />
          <div className="h-4 w-2/3 bg-paper-dark/60 rounded" />
        </div>

        {/* Map and list split skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
          <div className="lg:col-span-7 bg-paper-dark/40 border border-paper-line rounded-2xl" />
          <div className="lg:col-span-5 space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-paper-card border border-paper-line rounded-2xl p-5 space-y-3"
              >
                <div className="h-5 w-40 bg-paper-dark rounded" />
                <div className="h-4 w-52 bg-paper-dark/60 rounded" />
                <div className="h-3 w-32 bg-paper-dark/40 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
