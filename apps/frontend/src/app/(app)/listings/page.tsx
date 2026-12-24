"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useProfile, useDeleteBook, queryKeys } from "@/hooks";
import { IBook } from "@/types";
import {
  Loader2,
  Layers,
  Plus,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { EditBookModal } from "@/components/books/EditBookModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import {
  ListingsFilterBar,
  type ListingsTab,
} from "@/components/listings/ListingsFilterBar";
import { ListingsGrid } from "@/components/listings/ListingsGrid";
import { ListingsEmptyState } from "@/components/listings/ListingsEmptyState";

function MyListingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as ListingsTab) || "listed";
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const queryClient = useQueryClient();

  const {
    data: profile,
    isLoading: isProfileLoading,
    isError: isProfileError,
    error: profileErrorObj,
  } = useProfile({
    enabled: isAuthenticated && !authLoading,
  });

  const deleteBookMutation = useDeleteBook();

  const isLoading = isProfileLoading && !profile;
  const error = isProfileError
    ? (profileErrorObj as any)?.message || "Failed to load your listings."
    : null;
  const [activeTab, setActiveTab] = useState<ListingsTab>(initialTab);
  const [editingBook, setEditingBook] = useState<IBook | null>(null);
  const [deletingBook, setDeletingBook] = useState<IBook | null>(null);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/listings");
    }
  }, [authLoading, isAuthenticated, router]);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 5000);
  };

  const handleBookUpdated = (updatedBook: IBook) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
    showToast("success", `"${updatedBook.title}" updated successfully.`);
  };

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    try {
      await deleteBookMutation.mutateAsync(deletingBook._id);
      showToast(
        "success",
        `"${deletingBook.title}" was removed from your listings and the public catalogue.`
      );
      setDeletingBook(null);
    } catch (err: any) {
      showToast(
        "error",
        err.response?.data?.message ||
          err.message ||
          "Failed to delete book listing."
      );
    }
  };

  const allBooks = profile?.myListings || [];
  const listedBooks = allBooks.filter((book) => book.status !== "Exchanged");
  const acquiredBooks = allBooks.filter((book) => book.status === "Exchanged");

  return (
    <div className="bg-paper min-h-screen">
      <div className="wrap section-standard max-w-6xl space-y-8">
        {toast && (
          <div
            className={`p-4 rounded-lg border flex items-center justify-between gap-3 font-body text-sm shadow-sm transition-all ${
              toast.type === "success"
                ? "bg-moss/10 border-moss/30 text-moss"
                : "bg-oxblood/10 border-oxblood/30 text-oxblood"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-moss" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 text-oxblood" />
              )}
              <span className="font-medium">{toast.message}</span>
            </div>
            <button
              onClick={() => setToast(null)}
              className="text-ink-muted hover:text-ink transition-colors p-1"
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex justify-between items-center">
          <div>
            <h1 className="font-display text-3xl text-ink flex items-center gap-3">
              <Layers className="w-8 h-8 text-moss" />
              My Books
            </h1>
            <p className="mt-2 font-body text-ink-soft">
              Manage the books you have listed, edit details, or view acquired books.
            </p>
          </div>
          <Link href="/books/new" className="btn btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            List a Book
          </Link>
        </div>

        <ListingsFilterBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          listedCount={listedBooks.length}
          acquiredCount={acquiredBooks.length}
        />

        {authLoading || isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-ink-muted" />
          </div>
        ) : error ? (
          <div className="p-4 bg-status-pickup text-oxblood-base rounded-lg border border-oxblood-base font-body text-sm">
            <p>{error}</p>
          </div>
        ) : (
          <div>
            {activeTab === "listed" ? (
              listedBooks.length > 0 ? (
                <ListingsGrid
                  books={listedBooks}
                  activeTab="listed"
                  onEdit={(book) => setEditingBook(book)}
                  onDelete={(book) => setDeletingBook(book)}
                />
              ) : (
                <ListingsEmptyState tab="listed" />
              )
            ) : acquiredBooks.length > 0 ? (
              <ListingsGrid books={acquiredBooks} activeTab="acquired" />
            ) : (
              <ListingsEmptyState tab="acquired" />
            )}
          </div>
        )}
      </div>

      <EditBookModal
        isOpen={Boolean(editingBook)}
        book={editingBook}
        onClose={() => setEditingBook(null)}
        onBookUpdated={handleBookUpdated}
      />

      <ConfirmModal
        isOpen={Boolean(deletingBook)}
        onClose={() => !deleteBookMutation.isPending && setDeletingBook(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Book"
        isDestructive
        confirmText={deleteBookMutation.isPending ? "Deleting..." : "Yes, Delete Book"}
        cancelText="Keep Listing"
        message={
          <div className="space-y-3 font-body text-sm">
            <p>
              Are you sure you want to delete{" "}
              <strong className="text-ink font-semibold">
                "{deletingBook?.title}"
              </strong>
              ?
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

export default function MyListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper py-12 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-ink-muted" />
        </div>
      }
    >
      <MyListingsContent />
    </Suspense>
  );
}
