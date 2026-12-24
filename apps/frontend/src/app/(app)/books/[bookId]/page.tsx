import { cache, Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { fetchBookById } from "@/lib/api/books";
import { BookDetailContent } from "@/components/books/BookDetailContent";
import { BookDetailSkeleton } from "@/components/books/BookDetailSkeleton";

const getCachedBook = cache(async (id: string) => {
  try {
    return await fetchBookById(id);
  } catch {
    return null;
  }
});

interface PageProps {
  params: Promise<{ bookId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bookId } = await params;
  const book = await getCachedBook(bookId);

  if (!book) {
    return {
      title: "Book Not Found | BooksExchange",
      description: "The requested book could not be found.",
    };
  }

  const title = `${book.title} by ${book.author} | BooksExchange`;
  const description =
    book.description?.slice(0, 160) || `Read and exchange ${book.title} on BooksExchange.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: book.images?.length ? [{ url: book.images[0] }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function BookDetailPage({ params }: PageProps) {
  const { bookId } = await params;
  const initialBook = await getCachedBook(bookId);

  if (!initialBook) {
    notFound();
  }

  return (
    <Suspense fallback={<BookDetailSkeleton />}>
      <BookDetailContent bookId={bookId} initialBook={initialBook} />
    </Suspense>
  );
}
