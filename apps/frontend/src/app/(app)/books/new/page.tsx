import type { Metadata } from "next";
import { NewBookContent } from "@/components/books/new/NewBookContent";

export const metadata: Metadata = {
  title: "List a Book | BooksExchange",
  description:
    "Share a book from your shelf with the BooksExchange community. Upload photos, set a condition, and earn reward points when it finds a new reader.",
};

export default function NewBookPage() {
  return <NewBookContent />;
}
