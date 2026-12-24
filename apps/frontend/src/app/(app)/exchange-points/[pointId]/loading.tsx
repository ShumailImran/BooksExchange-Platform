import React from "react";

export default function ExchangePointDetailLoading() {
  return (
    <div className="bg-paper min-h-screen py-10 animate-pulse">
      <div className="wrap max-w-4xl mx-auto px-4 space-y-6">
        <div className="h-4 w-32 bg-paper-dark rounded" />
        <div className="bg-paper-card border border-paper-line rounded-2xl p-8 space-y-4">
          <div className="h-8 w-2/3 bg-paper-dark rounded" />
          <div className="h-4 w-1/2 bg-paper-dark/60 rounded" />
          <div className="h-28 w-full bg-paper-dark/40 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
