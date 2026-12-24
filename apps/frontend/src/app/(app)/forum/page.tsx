import { Suspense } from "react";
import type { Metadata } from "next";
import { ForumBrowseContent } from "@/components/forum/ForumBrowseContent";
import { ForumBrowseSkeleton } from "@/components/forum/ForumBrowseSkeleton";

export const metadata: Metadata = {
  title: "Community Forum — BooksExchange",
  description:
    "Engage with fellow book lovers, discuss literary works, share exchange recommendations, and converse on reading tips.",
  openGraph: {
    title: "Community Forum — BooksExchange",
    description:
      "Engage with fellow book lovers, discuss literary works, and share exchange recommendations.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Community Forum — BooksExchange",
    description:
      "Engage with fellow book lovers, discuss literary works, and share exchange recommendations.",
  },
};

export default function ForumPage() {
  return (
    <Suspense fallback={<ForumBrowseSkeleton />}>
      <ForumBrowseContent />
    </Suspense>
  );
}
