"use client";

import React from "react";
import { IBook } from "@/types";
import { BookCard } from "@/components/books/BookCard";
import type { ListingsTab } from "./ListingsFilterBar";

interface ListingsGridProps {
  books: IBook[];
  activeTab: ListingsTab;
  onEdit?: (book: IBook) => void;
  onDelete?: (book: IBook) => void;
}

export function ListingsGrid({
  books,
  activeTab,
  onEdit,
  onDelete,
}: ListingsGridProps) {
  return (
    <div
      role="tabpanel"
      id={`panel-${activeTab}`}
      aria-labelledby={`tab-${activeTab}`}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6"
    >
      {books.map((book) => (
        <BookCard
          key={book._id}
          book={book}
          onEdit={
            book.status === "Available" && onEdit
              ? () => onEdit(book)
              : undefined
          }
          onDelete={
            book.status === "Available" && onDelete
              ? () => onDelete(book)
              : undefined
          }
        />
      ))}
    </div>
  );
}
