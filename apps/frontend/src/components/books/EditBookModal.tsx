"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { IBook, BookCondition } from "@/types";
import { updateBook, uploadBookImages, getValuationPreview } from "@/lib/api/books";
import {
  X,
  Upload,
  Loader2,
  AlertCircle,
  ImageIcon,
  Sparkles,
  CheckCircle2,
  Trash2,
  Star,
  BookOpen,
} from "lucide-react";

interface EditBookModalProps {
  isOpen: boolean;
  book: IBook | null;
  onClose: () => void;
  onBookUpdated: (updatedBook: IBook) => void;
}

const CONDITIONS: { value: BookCondition; label: string; description: string }[] = [
  { value: "New", label: "New", description: "Unread, pristine condition" },
  { value: "Like New", label: "Like New", description: "Barely read, crisp pages" },
  { value: "Good", label: "Good", description: "Minor wear, fully intact" },
  { value: "Fair", label: "Fair", description: "Noticeable shelf wear or dog-ears" },
  { value: "Poor", label: "Poor", description: "Heavy wear, pages intact and readable" },
];

const GENRE_OPTIONS = [
  "Fiction",
  "Non-Fiction",
  "Science Fiction",
  "Fantasy",
  "Mystery",
  "Thriller",
  "Romance",
  "Horror",
  "Biography",
  "History",
  "Science",
  "Philosophy",
  "Poetry",
  "Drama",
  "Self-Help",
  "Business",
  "Travel",
  "Art",
  "Children",
  "Classic",
  "Other",
];

const LANGUAGES = [
  "English",
  "Urdu",
  "Arabic",
  "French",
  "Spanish",
  "German",
  "Chinese",
  "Japanese",
  "Russian",
  "Hindi",
  "Other",
];

export function EditBookModal({
  isOpen,
  book,
  onClose,
  onBookUpdated,
}: EditBookModalProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState<BookCondition>("Good");
  const [genres, setGenres] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [publishedYear, setPublishedYear] = useState<string>("");
  const [language, setLanguage] = useState("English");
  const [images, setImages] = useState<string[]>([]);

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [valuationPoints, setValuationPoints] = useState<number | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state whenever book changes
  useEffect(() => {
    if (book && isOpen) {
      setTitle(book.title || "");
      setAuthor(book.author || "");
      setDescription(book.description || "");
      setCondition(book.condition || "Good");
      setGenres(book.genre || []);
      setCity(book.location?.city || "");
      setCountry(book.location?.country || "");
      setPublishedYear(book.publishedYear ? String(book.publishedYear) : "");
      setLanguage(book.language || "English");
      setImages(book.images || []);
      setValuationPoints(book.pointValue || null);
      setErrorMessage(null);
    }
  }, [book, isOpen]);

  // Debounced valuation preview when core attributes change
  useEffect(() => {
    if (!title.trim() || !author.trim() || !isOpen) return;

    const timer = setTimeout(async () => {
      try {
        setIsEvaluating(true);
        const result = await getValuationPreview({
          title: title.trim(),
          author: author.trim(),
          condition,
          description: description.trim(),
          genre: genres,
          publishedYear: publishedYear ? parseInt(publishedYear, 10) : undefined,
        });
        if (result?.suggestedPoints) {
          setValuationPoints(result.suggestedPoints);
        }
      } catch (err) {
        // Soft fail for valuation preview
      } finally {
        setIsEvaluating(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [title, author, condition, description, genres, publishedYear, isOpen]);

  const toggleGenre = (g: string) => {
    setGenres((prev) =>
      prev.includes(g) ? prev.filter((item) => item !== g) : [...prev, g]
    );
  };

  const handleUploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
      const remaining = 5 - images.length;

      if (fileArray.length === 0) {
        setErrorMessage("Please select valid image files (JPG, PNG, WebP).");
        return;
      }
      if (remaining <= 0) {
        setErrorMessage("Maximum 5 images allowed per listing.");
        return;
      }

      const toUpload = fileArray.slice(0, remaining);
      setErrorMessage(null);
      setIsUploading(true);
      setUploadProgress(20);

      try {
        setUploadProgress(50);
        const urls = await uploadBookImages(toUpload);
        setUploadProgress(90);
        setImages((prev) => [...prev, ...urls]);
        setUploadProgress(100);
      } catch (err: any) {
        setErrorMessage(err?.message || "Failed to upload photos. Please try again.");
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    },
    [images.length]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files) {
        handleUploadFiles(e.dataTransfer.files);
      }
    },
    [handleUploadFiles]
  );

  const removeImage = (urlToRemove: string) => {
    setImages((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const makeCoverImage = (indexToMove: number) => {
    if (indexToMove === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(indexToMove, 1);
      return [item, ...copy];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;

    if (!title.trim()) {
      setErrorMessage("Book title is required.");
      return;
    }
    if (!author.trim()) {
      setErrorMessage("Author is required.");
      return;
    }
    if (description.trim().length < 10) {
      setErrorMessage("Description must be at least 10 characters long.");
      return;
    }
    if (!city.trim() || !country.trim()) {
      setErrorMessage("City and Country are required for exchange logistics.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const payload = {
        title: title.trim(),
        author: author.trim(),
        description: description.trim(),
        condition,
        genre: genres,
        images,
        publishedYear: publishedYear ? parseInt(publishedYear, 10) : undefined,
        language,
        location: {
          city: city.trim(),
          country: country.trim(),
        },
      };

      const res = await updateBook(book._id, payload);
      onBookUpdated(res.book);
      onClose();
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message ||
          err.message ||
          "Failed to update book listing."
      );
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen || !book) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink/50 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div
        className="relative bg-paper border border-paper-line rounded-lg shadow-2xl w-full max-w-3xl my-6 flex flex-col max-h-[92vh] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-paper-line bg-paper-card shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-paper-dark border border-paper-line flex items-center justify-center text-oxblood font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 id="modal-title" className="font-display font-bold text-xl text-ink">
                Edit Book Listing
              </h2>
              <p className="font-body text-xs text-ink-soft">
                Update details, condition, and photos for your exchange listing.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="text-ink-soft hover:text-oxblood transition-colors rounded-full p-2 hover:bg-oxblood/10 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorMessage && (
            <div className="p-3.5 bg-oxblood/10 border border-oxblood/30 rounded-md text-oxblood text-xs font-body flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Core Info Grid */}
          <div className="space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted font-bold">
              1. Bibliographic Identity
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-ink mb-1.5 font-semibold">
                  Book Title <span className="text-oxblood">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. The Shadow of the Wind"
                  className="w-full h-10 px-3 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink focus:outline-none focus:border-oxblood transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-ink mb-1.5 font-semibold">
                  Author <span className="text-oxblood">*</span>
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Carlos Ruiz Zafón"
                  className="w-full h-10 px-3 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink focus:outline-none focus:border-oxblood transition-colors"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-ink mb-1.5 font-semibold">
                  Published Year
                </label>
                <input
                  type="number"
                  min="1000"
                  max={new Date().getFullYear() + 1}
                  value={publishedYear}
                  onChange={(e) => setPublishedYear(e.target.value)}
                  placeholder="e.g. 2001"
                  className="w-full h-10 px-3 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink focus:outline-none focus:border-oxblood transition-colors"
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-ink mb-1.5 font-semibold">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full h-10 px-3 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink focus:outline-none focus:border-oxblood transition-colors"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <hr className="border-paper-line" />

          {/* Condition Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted font-bold">
                2. Physical Condition <span className="text-oxblood">*</span>
              </h3>
              {valuationPoints !== null && (
                <span className="inline-flex items-center gap-1 font-mono text-xs text-brass font-bold bg-brass/10 border border-brass/30 px-2 py-0.5 rounded">
                  <Sparkles className="w-3.5 h-3.5" />
                  {isEvaluating ? "Calculating..." : `Estimated Valuation: ${valuationPoints} pts`}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {CONDITIONS.map((c) => {
                const selected = condition === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCondition(c.value)}
                    className={`p-3 rounded-md border text-left transition-all flex flex-col justify-between ${
                      selected
                        ? "border-oxblood bg-oxblood/10 shadow-sm ring-1 ring-oxblood"
                        : "border-paper-line bg-paper hover:border-oxblood/50 hover:bg-paper-card"
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold uppercase tracking-wider block ${
                        selected ? "text-oxblood" : "text-ink"
                      }`}
                    >
                      {c.label}
                    </span>
                    <span className="font-body text-[11px] text-ink-soft mt-1 leading-tight">
                      {c.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-paper-line" />

          {/* Genres */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted font-bold">
              3. Genres & Categories
            </h3>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 border border-paper-line/70 rounded-md bg-paper-dark/20">
              {GENRE_OPTIONS.map((g) => {
                const active = genres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGenre(g)}
                    className={`px-2.5 py-1 rounded-[3px] font-mono text-[11px] uppercase tracking-wider transition-colors border ${
                      active
                        ? "bg-oxblood text-paper border-oxblood font-bold"
                        : "bg-paper text-ink-soft border-paper-line hover:border-oxblood/50 hover:text-ink"
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-paper-line" />

          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs uppercase tracking-wider text-ink-muted font-bold">
                4. Description & Notes <span className="text-oxblood">*</span>
              </label>
              <span className="font-mono text-[11px] text-ink-muted">
                {description.length}/5000 characters
              </span>
            </div>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the condition, edition, special inscriptions, or synopsis..."
              className="w-full p-3 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-oxblood transition-colors"
              required
            />
          </div>

          <hr className="border-paper-line" />

          {/* Location */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted font-bold">
              5. Exchange Location <span className="text-oxblood">*</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-ink mb-1.5 font-semibold">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Lahore"
                  className="w-full h-10 px-3 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink focus:outline-none focus:border-oxblood transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-ink mb-1.5 font-semibold">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Pakistan"
                  className="w-full h-10 px-3 border border-paper-line rounded-[3px] bg-paper font-body text-sm text-ink focus:outline-none focus:border-oxblood transition-colors"
                  required
                />
              </div>
            </div>
          </div>

          <hr className="border-paper-line" />

          {/* Photos Management */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted font-bold">
                  6. Photos & Covers
                </h3>
                <p className="font-body text-xs text-ink-soft mt-0.5">
                  The first photo is used as the primary catalogue cover. (Max 5 photos)
                </p>
              </div>
              <span className="font-mono text-xs text-ink-muted">
                {images.length}/5 photos
              </span>
            </div>

            {/* Current Images Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {images.map((url, idx) => {
                  const isCover = idx === 0;
                  return (
                    <div
                      key={url}
                      className="relative group aspect-[2/3] border border-paper-line rounded-md overflow-hidden bg-paper-dark/20 shadow-sm flex flex-col justify-between"
                    >
                      <Image
                        src={url}
                        alt={`Photo ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 20vw"
                        className="object-cover"
                      />

                      {/* Cover Badge */}
                      {isCover ? (
                        <span className="absolute top-2 left-2 font-mono text-[9px] uppercase bg-oxblood text-paper px-2 py-0.5 rounded font-bold shadow-sm flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-paper" />
                          Cover
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => makeCoverImage(idx)}
                          className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity font-mono text-[9px] uppercase bg-ink/80 text-paper hover:bg-oxblood px-1.5 py-0.5 rounded"
                          title="Make this the cover image"
                        >
                          Set Cover
                        </button>
                      )}

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => removeImage(url)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-paper/90 text-oxblood border border-paper-line flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-oxblood hover:text-paper shadow-sm"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}

                {/* Empty Slots */}
                {Array.from({ length: Math.max(0, 5 - images.length) }).map((_, i) => (
                  <div
                    key={`slot-${i}`}
                    onClick={() => !isUploading && fileInputRef.current?.click()}
                    className="aspect-[2/3] border border-dashed border-paper-line rounded-md bg-paper-dark/10 flex flex-col items-center justify-center cursor-pointer hover:border-oxblood/50 hover:bg-paper-dark/20 transition-colors text-ink-muted"
                  >
                    <ImageIcon className="w-5 h-5 opacity-40 mb-1" />
                    <span className="font-mono text-[9px] uppercase">Add Photo</span>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Area */}
            {images.length < 5 && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => !isUploading && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
                  dragOver
                    ? "border-oxblood bg-oxblood/5"
                    : isUploading
                    ? "border-paper-line bg-paper-dark/20 cursor-not-allowed"
                    : "border-paper-line bg-paper hover:border-oxblood/60 hover:bg-paper-dark/10"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={isUploading || images.length >= 5}
                  onChange={(e) => e.target.files && handleUploadFiles(e.target.files)}
                />

                {isUploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-7 h-7 text-oxblood animate-spin" />
                    <span className="font-mono text-xs uppercase text-ink">
                      Uploading to secure storage ({uploadProgress}%)...
                    </span>
                    <div className="w-36 h-1.5 bg-paper-dark rounded-full overflow-hidden">
                      <div
                        className="h-full bg-oxblood transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <Upload className="w-6 h-6 text-ink-muted" />
                    <p className="font-body text-xs font-semibold text-ink">
                      Click or drag photos here to upload
                    </p>
                    <p className="font-body text-[11px] text-ink-soft">
                      JPG, PNG, WebP (up to 1MB each)
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-paper-line bg-paper-card shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 rounded font-body text-sm text-ink-soft hover:text-ink hover:bg-paper-dark transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSaving || isUploading}
            className="btn btn-primary px-6 py-2 text-sm flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
