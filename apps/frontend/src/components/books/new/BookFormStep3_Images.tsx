"use client";

import React, { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { useNewBookStore } from "@/lib/stores/newBookStore";
import { uploadBookImages } from "@/lib/api/books";
import { Upload, X, ImageIcon, Loader2 } from "lucide-react";

export function BookFormStep3_Images() {
  const { form, errors, isUploading, uploadProgress, setField, setIsUploading, setUploadProgress } = useNewBookStore();
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
      const remaining = 5 - form.images.length;

      if (fileArray.length === 0) {
        setLocalError("Please select image files only (JPG, PNG, WebP).");
        return;
      }
      if (remaining <= 0) {
        setLocalError("Maximum 5 images allowed per listing.");
        return;
      }

      const toUpload = fileArray.slice(0, remaining);
      setLocalError(null);
      setIsUploading(true);
      setUploadProgress(10);

      try {
        setUploadProgress(40);
        const urls = await uploadBookImages(toUpload);
        setUploadProgress(90);
        setField("images", [...form.images, ...urls]);
        setUploadProgress(100);
      } catch (err: any) {
        setLocalError(err?.message || "Upload failed. Please try again.");
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    },
    [form.images, setField, setIsUploading, setUploadProgress]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      handleUpload(e.dataTransfer.files);
    },
    [handleUpload]
  );

  const removeImage = (url: string) => {
    setField("images", form.images.filter((img) => img !== url));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink mb-1">
          Book Photos
        </h2>
        <p className="font-body text-sm text-ink-soft">
          Upload up to 5 photos. Show the cover, spine, and any notable wear.
        </p>
      </div>

      {/* Upload Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !isUploading && inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-lg p-8 sm:p-12 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
          dragOver
            ? "border-oxblood bg-oxblood/5"
            : isUploading
            ? "border-paper-line bg-paper-dark/30 cursor-not-allowed"
            : "border-paper-line bg-paper hover:border-oxblood/60 hover:bg-paper-dark/20"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          disabled={isUploading || form.images.length >= 5}
          onChange={(e) => e.target.files && handleUpload(e.target.files)}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-oxblood animate-spin" />
            <p className="font-mono text-xs uppercase text-ink">Uploading photos...</p>
            <div className="w-48 h-1 bg-paper-dark rounded-full overflow-hidden">
              <div
                className="h-full bg-oxblood rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-paper-line bg-paper-card flex items-center justify-center mb-4">
              <Upload className="w-6 h-6 text-ink-soft" />
            </div>
            <p className="font-display font-semibold text-base text-ink mb-1">
              Drag & drop photos here
            </p>
            <p className="font-body text-sm text-ink-soft mb-3">
              or click to browse — JPG, PNG, WebP up to 1 MB each
            </p>
            <span className="font-mono text-[11px] text-ink-muted uppercase tracking-wider">
              {form.images.length}/5 images added
            </span>
          </>
        )}
      </div>

      {(localError || errors.images) && (
        <p className="font-mono text-[11px] text-oxblood bg-oxblood/5 border border-oxblood/30 px-3 py-2 rounded">
          {localError || errors.images}
        </p>
      )}

      {/* Image Previews Grid */}
      {form.images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {form.images.map((url, idx) => (
            <div
              key={url}
              className="relative group aspect-square border border-paper-line rounded-md overflow-hidden bg-paper-dark/20"
            >
              <Image
                src={url}
                alt={`Book photo ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition-opacity"
              />
              <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/20 transition-colors" />
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 font-mono text-[8px] uppercase bg-oxblood text-paper px-1.5 py-0.5 rounded-[2px] font-bold">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-paper/90 border border-paper-line text-oxblood flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-paper shadow-sm"
                aria-label="Remove image"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {/* Placeholder slots */}
          {Array.from({ length: Math.max(0, 5 - form.images.length) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              onClick={() => !isUploading && inputRef.current?.click()}
              className="aspect-square border border-dashed border-paper-line rounded-md bg-paper-dark/10 flex items-center justify-center cursor-pointer hover:border-oxblood/40 transition-colors"
            >
              <ImageIcon className="w-5 h-5 text-ink-muted opacity-50" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
