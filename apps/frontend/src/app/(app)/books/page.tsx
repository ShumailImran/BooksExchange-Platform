import { Suspense } from "react";
import type { Metadata } from "next";
import { BooksBrowseContent } from "@/components/books/BooksBrowseContent";
import { BookGridSkeleton } from "@/components/books/BookGridSkeleton";

export const metadata: Metadata = {
  title: "Library Catalogue — Browse & Exchange Books | BooksExchange",
  description:
    "Explore community-shared books available for point-based peer-to-peer exchange. Filter by genre, condition, and location.",
  openGraph: {
    title: "Library Catalogue — BooksExchange",
    description:
      "Explore community-shared books available for point-based peer-to-peer exchange.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Library Catalogue — BooksExchange",
    description:
      "Explore community-shared books available for point-based peer-to-peer exchange.",
  },
};

export default function BooksBrowsePage() {
  return (
    <Suspense fallback={<BookGridSkeleton />}>
      <BooksBrowseContent />
    </Suspense>
  );
}
