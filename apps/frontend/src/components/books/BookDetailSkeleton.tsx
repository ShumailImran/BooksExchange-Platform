import React from "react";

export function BookDetailSkeleton() {
  return (
    <div className="bg-paper min-h-screen py-8 md:py-12 animate-pulse">
      <div className="wrap max-w-6xl mx-auto px-4">
        {/* Breadcrumb skeleton */}
        <div className="h-4 w-32 bg-paper-dark rounded mb-8" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column (Cover + Owner) */}
          <div className="md:col-span-5 lg:col-span-4 space-y-6">
            <div className="aspect-[2/3] w-full rounded-2xl bg-paper-dark border border-paper-line shadow-sm" />
            <div className="h-12 w-full rounded-xl bg-paper-dark border border-paper-line" />
            <div className="h-24 w-full rounded-xl bg-paper-dark/60 border border-paper-line" />
          </div>

          {/* Right Column (Details + Actions) */}
          <div className="md:col-span-7 lg:col-span-8 space-y-6">
            <div className="flex gap-2">
              <div className="h-6 w-20 bg-paper-dark rounded-full" />
              <div className="h-6 w-24 bg-paper-dark rounded-full" />
            </div>

            <div className="h-10 w-3/4 bg-paper-dark rounded-lg" />
            <div className="h-6 w-1/2 bg-paper-dark/70 rounded" />

            <div className="h-14 w-48 bg-paper-dark rounded-2xl" />

            {/* Description lines */}
            <div className="space-y-3 pt-4 border-t border-paper-line">
              <div className="h-4 w-full bg-paper-dark/60 rounded" />
              <div className="h-4 w-5/6 bg-paper-dark/60 rounded" />
              <div className="h-4 w-4/6 bg-paper-dark/60 rounded" />
            </div>

            {/* Spec grid skeleton */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-paper-dark/50 border border-paper-line" />
              ))}
            </div>

            {/* Action buttons */}
            <div className="pt-8 flex gap-4">
              <div className="h-12 flex-1 rounded-xl bg-paper-dark" />
              <div className="h-12 w-14 rounded-xl bg-paper-dark" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
