import { cache, Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { fetchBookHistory } from "@/lib/api/books";
import { BookTimelineContent } from "@/components/books/history/BookTimelineContent";
import { BookTimelineSkeleton } from "@/components/books/history/BookTimelineSkeleton";

const getCachedTimeline = cache(async (id: string) => {
  try {
    return await fetchBookHistory(id);
  } catch {
    return null;
  }
});

interface PageProps {
  params: Promise<{ bookId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bookId } = await params;
  const data = await getCachedTimeline(bookId);

  if (!data?.book) {
    return {
      title: "Book Timeline | BooksExchange",
      description: "Travel history of this book in BooksExchange.",
    };
  }

  const { book } = data;
  return {
    title: `Living Journey of ${book.title} | BooksExchange`,
    description: `Track reader milestones, ratings, and physical travels of ${book.title} across community exchange hubs.`,
    openGraph: {
      title: `Living Journey of ${book.title}`,
      description: `Track reader milestones, ratings, and physical travels of ${book.title} across community exchange hubs.`,
      images: book.images?.length ? [{ url: book.images[0] }] : undefined,
    },
  };
}

export default async function BookTimelinePage({ params }: PageProps) {
  const { bookId } = await params;
  const initialData = await getCachedTimeline(bookId);

  if (!initialData) {
    notFound();
  }

  return (
    <Suspense fallback={<BookTimelineSkeleton />}>
      <BookTimelineContent bookId={bookId} initialData={initialData} />
    </Suspense>
  );
}
