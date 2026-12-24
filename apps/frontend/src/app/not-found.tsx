import React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { BookX, Home, Search, MapPin, MessageSquare, ArrowRight } from "lucide-react";

export const metadata = {
  title: "404 — Volume Not Found | BooksExchange Archive",
  description: "The requested archive page or catalogued book could not be found.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <Header />

      <main className="flex-1 flex items-center justify-center py-16 sm:py-24">
        <div className="wrap max-w-2xl text-center">
          {/* Tactile 404 Archive Card */}
          <div className="relative bg-paper-card border border-paper-line rounded-lg p-8 sm:p-12 shadow-tactile">
            {/* Archival Postal Stamp Graphic */}
            <div className="absolute -top-4 -right-3 z-20 w-24 h-24 rounded-full border-2 border-dashed border-oxblood text-oxblood font-mono text-[9.5px] font-bold uppercase tracking-wider flex items-center justify-center text-center p-2 mix-blend-multiply bg-paper/95 pointer-events-none transform rotate-12 shadow-sm">
              <span>De-Catalogued 404</span>
            </div>

            <div className="flex flex-col items-center">
              <Eyebrow className="mb-4 justify-center">
                Missing Archival Record
              </Eyebrow>

              {/* 404 Display */}
              <div className="flex items-center gap-3 my-2">
                <span className="font-display font-bold text-6xl sm:text-8xl text-oxblood tracking-tight">
                  404
                </span>
              </div>

              {/* Lost Volume Icon + Title */}
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mb-3 leading-snug">
                This volume has wandered off the shelf.
              </h1>

              <p className="text-sm sm:text-base text-ink-soft max-w-md leading-relaxed mb-8">
                The manuscript, ledger page, or book passport you requested does not exist
                in our circulation records or may have been relocated.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 w-full sm:w-auto mb-8">
                <Button href="/" variant="primary" size="md">
                  <Home className="w-4 h-4" />
                  <span>Return to Home</span>
                </Button>
                <Button href="/books" variant="ghost" size="md">
                  <Search className="w-4 h-4" />
                  <span>Search Catalogue</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
