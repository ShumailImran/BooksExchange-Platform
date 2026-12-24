"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useBookHistory } from "@/hooks";
import { useAuthStore } from "@/lib/stores/authStore";
import { AddJourneyModal } from "@/components/books/history/AddJourneyModal";
import {
  MapPin,
  Calendar,
  BookOpen,
  ChevronLeft,
  Loader2,
  AlertCircle,
  Plus,
  Star,
} from "lucide-react";

interface BookTimelineContentProps {
  bookId: string;
  initialData?: any;
}

export function BookTimelineContent({ bookId, initialData }: BookTimelineContentProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [showAddModal, setShowAddModal] = useState(false);

  const { data = initialData, isLoading, error } = useBookHistory(bookId, {
    initialData,
  });

  if (isLoading && !data) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-12">
        <Loader2 className="w-10 h-10 animate-spin text-oxblood" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-paper flex flex-col items-center justify-center p-8 text-center">
        <AlertCircle className="w-12 h-12 text-oxblood mb-4 opacity-50" />
        <h2 className="text-xl font-bold font-display text-ink mb-2">Timeline Not Found</h2>
        <p className="font-body text-ink-soft mb-6 max-w-sm">
          We couldn't find the travel history for this book.
        </p>
        <button
          onClick={() => router.back()}
          className="btn btn-ghost font-mono text-sm uppercase tracking-wider"
        >
          Return to Book
        </button>
      </div>
    );
  }

  const { book, history } = data;
  const timeline = history?.timeline || [];

  const isOwner =
    user && typeof book.ownerId === "object"
      ? user._id === book.ownerId._id
      : user && user._id === book.ownerId;

  return (
    <div className="min-h-screen bg-paper py-8 md:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* Navigation */}
        <Link
          href={`/books/${bookId}`}
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink-soft hover:text-oxblood transition-colors mb-8"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Book Details
        </Link>

        {/* Book Header Summary */}
        <div className="bg-paper-card border border-paper-line rounded-xl p-6 shadow-sm mb-10 flex flex-col sm:flex-row gap-6 items-center sm:items-start text-center sm:text-left">
          {book.images && book.images[0] ? (
            <Image
              src={book.images[0]}
              alt={book.title}
              width={96}
              height={144}
              className="w-24 h-36 object-cover rounded shadow-md shrink-0 border border-paper-line"
            />
          ) : (
            <div className="w-24 h-36 bg-paper-dark border border-paper-line rounded flex items-center justify-center shrink-0 shadow-md">
              <BookOpen className="w-8 h-8 text-ink-muted" />
            </div>
          )}

          <div className="flex-1">
            <h1 className="font-display font-bold text-2xl text-ink leading-tight">
              {book.title}
            </h1>
            <p className="font-display italic text-lg text-ink-soft mb-4">by {book.author}</p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 font-mono text-xs text-ink-muted">
              <span>{history?.totalReaders || timeline.length} Readers</span>
              <span className="w-1 h-1 rounded-full bg-paper-line"></span>
              <span>{history?.totalCountriesReached?.length || 1} Countries</span>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4 border-b border-paper-line pb-6">
          <div>
            <h2 className="font-display font-bold text-xl text-ink">Living Travel History</h2>
            <p className="font-body text-sm text-ink-soft mt-1">See where this physical book has traveled.</p>
          </div>

          {isOwner ? (
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary px-5 py-2.5 font-mono text-xs uppercase tracking-wider flex items-center gap-2 w-full sm:w-auto justify-center shadow-md hover:shadow-lg transition-shadow"
            >
              <Plus className="w-4 h-4" />
              Add My Journey
            </button>
          ) : (
            <div className="text-right">
              <span className="font-mono text-[10px] text-ink-muted uppercase tracking-widest block mb-1">Status</span>
              <span className="font-mono text-xs uppercase tracking-wider text-ink-soft border border-dashed border-paper-line px-4 py-2 rounded inline-block">
                Public Timeline
              </span>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="relative pl-4 sm:pl-0">
          {/* Vertical Line */}
          <div className="absolute left-[27px] sm:left-1/2 top-0 bottom-0 w-0.5 bg-paper-line -translate-x-1/2"></div>

          {timeline.length === 0 ? (
            <div className="text-center py-12 bg-paper-card border border-paper-line rounded-lg relative z-10">
              <p className="font-body text-ink-soft">No journeys recorded yet. Be the first to add to this timeline!</p>
            </div>
          ) : (
            <div className="space-y-12">
              {timeline.map((entry: any, idx: number) => (
                <div key={entry.nodeId || idx} className="relative flex flex-col sm:flex-row items-center justify-between w-full">

                  {/* Timeline Node Center Circle */}
                  <div className="absolute left-[27px] sm:left-1/2 w-6 h-6 bg-paper border-[3px] border-oxblood rounded-full -translate-x-1/2 z-10"></div>

                  {/* Card Content (Alternates left/right on desktop) */}
                  <div className={`w-full sm:w-[calc(50%-2rem)] pl-14 sm:pl-0 ${idx % 2 === 0 ? 'sm:text-right sm:pr-8 sm:ml-0' : 'sm:ml-auto sm:pl-8'}`}>
                    <div className="bg-paper-card border border-paper-line p-5 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                      <div className={`flex items-center gap-3 mb-3 ${idx % 2 === 0 ? 'sm:flex-row-reverse' : ''}`}>
                        <div className="w-8 h-8 rounded-full bg-paper-dark flex items-center justify-center font-bold text-ink shrink-0 overflow-hidden border border-paper-line">
                          {entry.readerAvatarUrl ? (
                            <Image
                              src={entry.readerAvatarUrl}
                              alt=""
                              width={32}
                              height={32}
                              className="w-full h-full object-cover"
                              unoptimized={entry.readerAvatarUrl.includes("ui-avatars.com") || entry.readerAvatarUrl.includes(".svg")}
                            />
                          ) : (
                            entry.readerName?.charAt(0).toUpperCase() || "?"
                          )}
                        </div>
                        <div>
                          <h4 className="font-body font-bold text-base text-ink">{entry.readerName}</h4>
                          <span className="font-mono text-[10px] text-ink-muted flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(entry.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {entry.rating && (
                        <div className={`flex items-center gap-0.5 mb-3 ${idx % 2 === 0 ? 'sm:justify-end' : ''}`}>
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < entry.rating ? "fill-brass text-brass" : "text-paper-line"}`} />
                          ))}
                        </div>
                      )}

                      {entry.notes && (
                        <p className="font-body text-sm text-ink-soft mb-4 italic">"{entry.notes}"</p>
                      )}

                      <div className={`flex items-center gap-3 font-mono text-xs font-semibold text-oxblood ${idx % 2 === 0 ? 'sm:justify-end' : ''}`}>
                        <span className="flex items-center gap-1 bg-oxblood/10 px-2 py-1 rounded">
                          <MapPin className="w-3.5 h-3.5" />
                          {entry.city}
                        </span>
                        {entry.durationWeeks && (
                          <span className="bg-paper-dark px-2 py-1 rounded text-ink-soft border border-paper-line">
                            {entry.durationWeeks} wk{entry.durationWeeks > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* End of timeline cap */}
        {timeline.length > 0 && (
          <div className="flex justify-start sm:justify-center mt-12 relative">
            <div className="w-3 h-3 rounded-full bg-paper-line relative z-10 ml-[21px] sm:ml-0"></div>
          </div>
        )}

      </div>

      {showAddModal && (
        <AddJourneyModal 
          bookId={bookId} 
          onClose={() => setShowAddModal(false)}
          defaultCity={(user as any)?.location?.cityName || ""} 
        />
      )}
    </div>
  );
}
