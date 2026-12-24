import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addBookHistoryNote } from "@/lib/api/books";
import { X, MapPin, Calendar, Star, Send, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface AddJourneyModalProps {
  bookId: string;
  onClose: () => void;
  defaultCity?: string;
}

export function AddJourneyModal({ bookId, onClose, defaultCity = "" }: AddJourneyModalProps) {
  const queryClient = useQueryClient();
  const [city, setCity] = useState(defaultCity);
  const [durationWeeks, setDurationWeeks] = useState(1);
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const mutation = useMutation({
    mutationFn: () => addBookHistoryNote(bookId, { city, durationWeeks, rating, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book-history", bookId] });
      toast.success("Reading journey note added successfully!");
      onClose();
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || error.message || "Failed to add journey note.";
      setErrorMsg(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) {
      setErrorMsg("City is required.");
      return;
    }
    mutation.mutate();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-journey-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-paper-card border border-paper-line rounded-xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200"
      >
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-paper-line flex items-center justify-between bg-paper-dark/30">
          <h3 id="add-journey-title" className="font-display font-bold text-xl text-ink">Add Reading Journey</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-ink-muted hover:text-oxblood transition-colors rounded-full hover:bg-paper"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errorMsg && (
            <div className="bg-oxblood/10 border border-oxblood/30 text-oxblood px-4 py-3 rounded-lg text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="font-mono text-xs uppercase text-ink-soft tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                Read In (City)
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. San Francisco, CA"
                className="w-full bg-paper border border-paper-line rounded-lg px-4 py-2.5 text-[15px] font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-brass/50 focus:ring-1 focus:ring-brass/50"
              />
            </div>

            <div className="space-y-2">
              <label className="font-mono text-xs uppercase text-ink-soft tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Duration (Weeks)
              </label>
              <input
                type="number"
                min="1"
                max="52"
                value={durationWeeks}
                onChange={(e) => setDurationWeeks(parseInt(e.target.value))}
                className="w-full bg-paper border border-paper-line rounded-lg px-4 py-2.5 text-[15px] font-body text-ink focus:outline-none focus:border-brass/50 focus:ring-1 focus:ring-brass/50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-mono text-xs uppercase text-ink-soft tracking-wider flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5" />
              Rating (1-5)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 focus:outline-none"
                >
                  <Star className={`w-6 h-6 ${rating >= star ? "fill-brass text-brass" : "text-paper-line"}`} />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-mono text-xs uppercase text-ink-soft tracking-wider">
              Journey Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Where did you read it? What did you think? Leave a note for the next reader..."
              rows={4}
              className="w-full bg-paper border border-paper-line rounded-lg px-4 py-3 text-[15px] font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-brass/50 focus:ring-1 focus:ring-brass/50 resize-y"
            />
          </div>

          <div className="pt-4 border-t border-paper-line flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost px-5 py-2.5 font-mono text-xs uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="btn btn-primary px-6 py-2.5 font-mono text-xs uppercase tracking-wider flex items-center gap-2"
            >
              {mutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Stamp Passport
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
