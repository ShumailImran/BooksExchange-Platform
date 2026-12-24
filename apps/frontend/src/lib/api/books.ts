import { apiClient } from "./client";
import { IBooksResponse, IBook } from "@/types";

export interface GetBooksParams {
  search?: string;
  genre?: string | string[];
  condition?: string;
  status?: string;
  location?: string;
  maxPoints?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface CreateBookPayload {
  title: string;
  author: string;
  description: string;
  condition: "New" | "Like New" | "Good" | "Fair" | "Poor";
  genre?: string[];
  images?: string[];
  publishedYear?: number;
  language?: string;
  location: { city: string; country: string };
  tags?: string[];
}

export interface ValuationPreviewPayload {
  title: string;
  author: string;
  condition: string;
  description?: string;
  genre?: string[];
  publishedYear?: number;
}

export interface ValuationResult {
  suggestedPoints: number;
  reasoning: string;
}

export async function fetchBooks(params: GetBooksParams = {}): Promise<IBooksResponse> {
  const { data } = await apiClient.get<IBooksResponse>("/books", { params });
  return data;
}

export async function fetchBookById(id: string): Promise<IBook> {
  const { data } = await apiClient.get<{ book: IBook } | IBook>(`/books/${id}`);
  return "book" in data ? data.book : data;
}

export async function requestBookExchange(id: string): Promise<{ message: string; book: IBook; newBalance: number }> {
  const { data } = await apiClient.post<{ message: string; book: IBook; newBalance: number }>(`/books/${id}/request`);
  return data;
}

export async function fetchBookHistory(id: string): Promise<any> {
  const { data } = await apiClient.get(`/books/${id}/history`);
  return data;
}

export interface AddBookHistoryNotePayload {
  city?: string;
  durationWeeks?: number;
  notes?: string;
  rating?: number;
}

export async function addBookHistoryNote(id: string, payload: AddBookHistoryNotePayload): Promise<any> {
  const { data } = await apiClient.post(`/books/${id}/history/notes`, payload);
  return data;
}

export async function uploadBookImages(files: File[]): Promise<string[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append("images", file));

  const { data } = await apiClient.post<{ urls: string[] }>("/upload/images", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.urls;
}

export async function getValuationPreview(payload: ValuationPreviewPayload): Promise<ValuationResult> {
  const { data } = await apiClient.post<ValuationResult>("/books/valuation-preview", payload);
  return data;
}

export async function createBook(
  payload: CreateBookPayload
): Promise<{ message: string; book: IBook; valuation: ValuationResult }> {
  const { data } = await apiClient.post<{ message: string; book: IBook; valuation: ValuationResult }>(
    "/books",
    payload
  );
  return data;
}

export interface UpdateBookPayload {
  title?: string;
  author?: string;
  description?: string;
  condition?: "New" | "Like New" | "Good" | "Fair" | "Poor";
  genre?: string[];
  images?: string[];
  publishedYear?: number;
  language?: string;
  location?: { city?: string; country?: string };
  tags?: string[];
}

export async function updateBook(
  id: string,
  payload: UpdateBookPayload
): Promise<{ message: string; book: IBook }> {
  const { data } = await apiClient.put<{ message: string; book: IBook }>(
    `/books/${id}`,
    payload
  );
  return data;
}

export async function deleteBook(
  id: string
): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/books/${id}`);
  return data;
}
