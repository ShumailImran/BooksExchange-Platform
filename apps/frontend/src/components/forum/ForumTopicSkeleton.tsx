import React from "react";

export function ForumTopicSkeleton() {
  return (
    <div className="bg-paper min-h-screen py-10 animate-pulse">
      <div className="wrap max-w-4xl mx-auto px-4 space-y-8">
        {/* Back button skeleton */}
        <div className="h-4 w-28 bg-paper-dark rounded" />

        {/* Topic main card */}
        <div className="bg-paper-card border border-paper-line rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-paper-dark" />
            <div className="space-y-1">
              <div className="h-4 w-32 bg-paper-dark rounded" />
              <div className="h-3 w-20 bg-paper-dark/60 rounded" />
            </div>
            <div className="ml-auto h-6 w-20 bg-paper-dark rounded-full" />
          </div>

          <div className="h-8 w-4/5 bg-paper-dark rounded-lg pt-2" />
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full bg-paper-dark/60 rounded" />
            <div className="h-4 w-5/6 bg-paper-dark/60 rounded" />
          </div>
        </div>

        {/* Reply box skeleton */}
        <div className="h-28 rounded-2xl bg-paper-dark/50 border border-paper-line" />

        {/* Comments tree skeleton */}
        <div className="space-y-4 pt-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-paper-card border border-paper-line rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-paper-dark" />
                <div className="h-4 w-24 bg-paper-dark rounded" />
              </div>
              <div className="h-4 w-3/4 bg-paper-dark/60 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
