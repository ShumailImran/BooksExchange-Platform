import React from "react";

export function ForumBrowseSkeleton() {
  return (
    <div className="bg-paper min-h-screen py-10 animate-pulse">
      <div className="wrap section-standard max-w-5xl mx-auto px-4 md:grid md:grid-cols-[240px_1fr] md:gap-8 flex flex-col gap-6">
        {/* Left Column (Button + Sidebar) */}
        <div className="space-y-6">
          <div className="h-11 w-full bg-paper-dark rounded-xl" />
          <div className="hidden md:block space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-9 w-full bg-paper-dark/60 rounded-lg" />
            ))}
          </div>
        </div>

        {/* Right Column (Header + Search + Topic Cards) */}
        <div className="space-y-6">
          <div className="flex justify-between items-end gap-4 pb-4 border-b border-paper-line">
            <div className="space-y-2">
              <div className="h-4 w-20 bg-paper-dark rounded" />
              <div className="h-8 w-48 bg-paper-dark rounded" />
            </div>
            <div className="h-10 w-64 bg-paper-dark rounded-lg" />
          </div>

          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="bg-paper-card border border-paper-line rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-paper-dark" />
                  <div className="h-4 w-32 bg-paper-dark rounded" />
                  <div className="h-4 w-16 bg-paper-dark/60 rounded-full" />
                </div>
                <div className="h-5 w-3/4 bg-paper-dark rounded" />
                <div className="h-4 w-full bg-paper-dark/50 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
