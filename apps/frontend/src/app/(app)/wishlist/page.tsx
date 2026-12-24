"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchProfile } from "@/lib/api/users";
import { useAuthStore } from "@/lib/stores/authStore";
import { BookCard } from "@/components/books/BookCard";
import { Loader2, Heart, Search } from "lucide-react";

export default function WishlistPage() {
  const user = useAuthStore((state) => state.user);

  const { data: profileData, isLoading, isError } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    enabled: !!user,
  });

  const wishlist = profileData?.user?.wishlist || [];

  return (
    <div className="bg-paper min-h-screen">
      <div className="wrap section-standard">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl md:text-4xl text-ink">My Wishlist</h1>
            <p className="font-body text-ink-soft mt-2 max-w-2xl">
              Books you have saved for later. Keep an eye on their availability.
            </p>
          </div>
        </div>

        {!user ? (
          <div className="text-center py-20 bg-paper-card border border-paper-line rounded-lg">
            <Heart className="w-12 h-12 text-ink-muted mx-auto mb-4" />
            <h2 className="font-display text-2xl text-ink mb-2">Sign in to view your wishlist</h2>
            <p className="font-body text-ink-soft mb-6">
              Create an account or log in to save books and request exchanges.
            </p>
            <Link href="/login" className="btn btn-primary inline-flex items-center gap-2">
              Sign In
            </Link>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-ink-muted" />
          </div>
        ) : isError ? (
          <div className="text-center py-12 text-oxblood-base bg-status-pickup rounded-lg border border-oxblood-base max-w-lg mx-auto">
            Failed to load wishlist. Please try again.
          </div>
        ) : wishlist.length === 0 ? (
          <div className="text-center py-20 bg-paper-card border border-paper-line rounded-lg">
            <div className="w-16 h-16 rounded-full bg-paper flex items-center justify-center mx-auto mb-4 border border-paper-line">
              <Heart className="w-6 h-6 text-ink-muted" />
            </div>
            <h2 className="font-display text-2xl text-ink mb-2">Your wishlist is empty</h2>
            <p className="font-body text-ink-soft mb-6 max-w-sm mx-auto">
              Explore the catalogue and save books you're interested in swapping for later.
            </p>
            <Link href="/books" className="btn btn-primary inline-flex items-center gap-2">
              <Search className="w-4 h-4" />
              Browse Books
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
            {wishlist.map((item: any) => {
              // The backend populates bookId with the actual Book object.
              const book = typeof item.bookId === "object" ? item.bookId : null;
              if (!book) return null;
              return <BookCard key={book._id} book={book} />;
            })}
          </div>
        )}
      </div>
    </div>
  );
}
