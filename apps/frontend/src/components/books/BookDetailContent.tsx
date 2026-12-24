"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { requestBookExchange, deleteBook } from "@/lib/api/books";
import { useBookDetail, useProfile, useWishlistMutation, queryKeys } from "@/hooks";
import { IBook } from "@/types";
import { useAuthStore } from "@/lib/stores/authStore";
import { EditBookModal } from "@/components/books/EditBookModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { toast } from "sonner";
import { ChevronLeft, Coins, CheckCircle2, AlertCircle } from "lucide-react";
import { BookGallery } from "./detail/BookGallery";
import { BookMetadataCard } from "./detail/BookMetadataCard";
import { BookOwnerCard } from "./detail/BookOwnerCard";
import { BookExchangeActionCard } from "./detail/BookExchangeActionCard";
import { BookSynopsisCard } from "./detail/BookSynopsisCard";

interface BookDetailContentProps {
  bookId: string;
  initialBook?: IBook;
}

export function BookDetailContent({ bookId, initialBook }: BookDetailContentProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();

  // TanStack Query for book details with SSR initialData fallback
  const { data: book = initialBook, isLoading } = useBookDetail(bookId, {
    initialData: initialBook,
  });

  // Modal & feedback states
  const [isExchanging, setIsExchanging] = useState(false);
  const [exchangeResult, setExchangeResult] = useState<{ success: boolean; message: string } | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // "Just listed" notice banner
  const searchParams = useSearchParams();
  const [showListedBanner, setShowListedBanner] = useState(searchParams.get("listed") === "1");

  // Wishlist from Profile Query
  const { data: profileData } = useProfile({ enabled: !!user });
  const wishlistMutation = useWishlistMutation();

  const wishlist = profileData?.user?.wishlist || [];
  const isWishlisted = wishlist.some((item) => {
    const id = typeof item.bookId === "string" ? item.bookId : (item.bookId as any)?._id;
    return id === bookId;
  });

  const handleToggleWishlist = () => {
    if (!user) {
      router.push(`/login?redirect=/books/${bookId}`);
      return;
    }
    wishlistMutation.mutate(bookId);
  };

  const handleDelete = async () => {
    if (!book) return;
    setIsDeleting(true);
    try {
      await deleteBook(book._id);
      queryClient.invalidateQueries({ queryKey: queryKeys.books.all });
      toast.success("Book listing deleted successfully.");
      router.push("/listings");
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "Failed to delete book.");
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleExecuteExchange = async () => {
    if (!book) return;
    setIsExchanging(true);
    setExchangeResult(null);

    try {
      const res = await requestBookExchange(book._id);
      setExchangeResult({ success: true, message: res.message });
      queryClient.setQueryData<IBook>(queryKeys.books.detail(bookId), (old) => {
        if (!old) return old;
        return { ...old, status: "Requested" };
      });
      useAuthStore.getState().updatePoints(res.newBalance);
      toast.success(res.message || "Book exchange requested successfully!");
    } catch (err: any) {
      const msg = err.message || "Failed to request book exchange. Check your points balance.";
      setExchangeResult({ success: false, message: msg });
      toast.error(msg);
    } finally {
      setIsExchanging(false);
      setShowConfirmModal(false);
    }
  };

  if (isLoading && !book) {
    return (
      <div className="min-h-screen bg-paper py-12">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-6 bg-paper-dark/50 rounded w-48 animate-pulse mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 aspect-[2/3] bg-paper-card border border-paper-line rounded-lg animate-pulse" />
            <div className="lg:col-span-7 space-y-6">
              <div className="h-10 bg-paper-dark/60 rounded w-3/4 animate-pulse" />
              <div className="h-6 bg-paper-dark/40 rounded w-1/2 animate-pulse" />
              <div className="h-32 bg-paper-card border border-paper-line rounded-lg animate-pulse" />
              <div className="h-48 bg-paper-card border border-paper-line rounded-lg animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-paper py-16 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-oxblood flex items-center justify-center mx-auto mb-4 text-oxblood">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="font-display font-bold text-2xl text-ink mb-2">Book Not Found</h2>
          <p className="font-body text-ink-soft text-sm mb-6">This book listing does not exist or has been removed.</p>
          <Link
            href="/books"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider bg-ink text-paper px-6 py-3 rounded-md hover:bg-oxblood transition-colors shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            Return to Catalogue
          </Link>
        </div>
      </div>
    );
  }

  const ownerName =
    typeof book.ownerId === "object" && book.ownerId !== null ? book.ownerId.username : "Community Member";

  const ownerLocation =
    book.location?.city && book.location?.country
      ? `${book.location.city}, ${book.location.country}`
      : book.location?.city || "Local Exchange Hub";

  const ownerAvatar =
    typeof book.ownerId === "object" && book.ownerId !== null ? book.ownerId.avatarUrl : null;

  const isOwner =
    typeof book.ownerId === "object" &&
    book.ownerId !== null &&
    user?._id === (book.ownerId as any)._id;

  const isAvailable = book.status === "Available";

  return (
    <div className="min-h-screen bg-paper py-8 md:py-12">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* "Just Listed" Notification */}
        {showListedBanner && (
          <div className="mb-6 flex items-center justify-between gap-4 p-4 bg-moss/8 border border-moss/30 rounded-lg">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-moss shrink-0" />
              <div>
                <p className="font-mono text-xs font-bold text-moss uppercase tracking-wider">Book Listed Successfully!</p>
                <p className="font-body text-xs text-ink-soft mt-0.5">+10 bonus points credited to your wallet. Your book is now live in the catalogue.</p>
              </div>
            </div>
            <button
              onClick={() => setShowListedBanner(false)}
              className="font-mono text-[10px] text-ink-muted hover:text-ink transition-colors shrink-0"
              aria-label="Dismiss banner"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Breadcrumb Navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/books"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink-soft hover:text-oxblood transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Library Catalogue
          </Link>
        </div>

        {/* Global Exchange Feedback Banner */}
        {exchangeResult && (
          <div
            className={`p-4 rounded-lg border mb-8 flex items-start gap-3 ${
              exchangeResult.success
                ? "bg-moss/10 border-moss text-moss-dark"
                : "bg-oxblood/10 border-oxblood text-oxblood-dark"
            }`}
          >
            {exchangeResult.success ? (
              <CheckCircle2 className="w-5 h-5 text-moss shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-oxblood shrink-0 mt-0.5" />
            )}
            <div className="flex-1 text-sm font-body font-medium">{exchangeResult.message}</div>
          </div>
        )}

        {/* Main 2-Column Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Gallery & Metadata Specs */}
          <div className="lg:col-span-5 space-y-6">
            <BookGallery
              images={book.images}
              title={book.title}
              author={book.author}
              condition={book.condition}
            />
            <BookMetadataCard
              isbn={book.isbn}
              viewCount={book.viewCount}
              language={book.language}
            />
          </div>

          {/* Right Column: Title, Exchange Action & Synopsis */}
          <div className="lg:col-span-7 space-y-8">
            {/* Title & Author Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {book.genre?.map((g) => (
                  <span
                    key={g}
                    className="font-mono text-xs uppercase tracking-wider bg-paper-dark/60 text-ink border border-paper-line px-3 py-1 rounded-full font-semibold"
                  >
                    {g}
                  </span>
                ))}
                {book.publishedYear && (
                  <span className="font-mono text-xs text-ink-muted">({book.publishedYear})</span>
                )}
              </div>

              <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-ink leading-tight">
                {book.title}
              </h1>

              <p className="font-display italic text-xl sm:text-2xl text-ink-soft mt-2">
                by {book.author}
              </p>
            </div>

            {/* Exchange Action Card with Embedded Owner Block */}
            <BookExchangeActionCard
              bookId={bookId}
              pointValue={book.pointValue}
              status={book.status}
              isAvailable={isAvailable}
              isOwner={isOwner}
              isWishlisted={isWishlisted}
              isExchanging={isExchanging}
              onRequestExchange={() => setShowConfirmModal(true)}
              onToggleWishlist={handleToggleWishlist}
              ownerNode={
                <BookOwnerCard
                  ownerName={ownerName}
                  ownerAvatar={ownerAvatar}
                  ownerLocation={ownerLocation}
                  isOwner={isOwner}
                  isAvailable={isAvailable}
                  onEdit={() => setShowEditModal(true)}
                  onDelete={() => setShowDeleteModal(true)}
                />
              }
            />

            {/* Synopsis & Tags Block */}
            <BookSynopsisCard
              description={book.description}
              tags={book.tags}
            />
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-swap-title">
          <div className="bg-paper-card border-2 border-paper-line rounded-lg p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 border-b border-dashed border-paper-line pb-3">
              <Coins className="w-6 h-6 text-brass" />
              <h3 id="confirm-swap-title" className="font-display font-bold text-xl text-ink">Confirm Book Request</h3>
            </div>

            <p className="font-body text-sm text-ink-soft leading-relaxed">
              You are requesting <strong className="text-ink">{book.title}</strong> for{" "}
              <strong className="text-brass font-mono">{book.pointValue} Points</strong>. Points will be transferred to the owner upon confirmation.
            </p>

            <div className="bg-paper p-3.5 rounded border border-paper-line font-mono text-xs space-y-1.5">
              <div className="flex justify-between text-ink-soft">
                <span>Book Cost:</span>
                <span className="font-bold text-ink">{book.pointValue} Pts</span>
              </div>
              <div className="flex justify-between text-ink-soft">
                <span>Your Current Points:</span>
                <span className="font-bold text-brass">{user?.pointsBalance || 0} Pts</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="w-1/2 btn btn-ghost text-xs font-mono uppercase tracking-wider py-2.5"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteExchange}
                disabled={isExchanging}
                className="w-1/2 btn btn-primary text-xs font-mono uppercase tracking-wider py-2.5"
              >
                {isExchanging ? "Processing..." : "Confirm Swap"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Listing Modal */}
      <EditBookModal
        isOpen={showEditModal}
        book={book}
        onClose={() => setShowEditModal(false)}
        onBookUpdated={(updated) => {
          queryClient.setQueryData(queryKeys.books.detail(bookId), updated);
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => !isDeleting && setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Book"
        isDestructive
        confirmText={isDeleting ? "Deleting..." : "Yes, Delete Book"}
        cancelText="Keep Listing"
        message={
          <div className="space-y-3 font-body text-sm">
            <p>
              Are you sure you want to delete
              <strong className="text-ink font-semibold"> "{book?.title}"</strong>?
            </p>
            <p className="text-xs text-ink-soft">
              This book will be permanently removed from your active listings and
              will no longer appear in the public exchange catalogue.
            </p>
          </div>
        }
      />
    </div>
  );
}
