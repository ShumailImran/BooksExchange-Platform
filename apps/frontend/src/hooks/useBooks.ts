import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  fetchBooks,
  fetchBookById,
  fetchBookHistory,
  createBook,
  updateBook,
  deleteBook,
  requestBookExchange,
  GetBooksParams,
  CreateBookPayload,
  UpdateBookPayload,
} from "@/lib/api/books";
import { queryKeys } from "./queryKeys";
import { IBook, IBooksResponse } from "@/types";

export interface UseBooksReturn {
  books: IBook[];
  totalItems: number;
  totalPages: number;
  genreCounts?: Record<string, number>;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: unknown;
  data?: IBooksResponse;
  refetch: () => Promise<any>;
}

/**
 * Fetch books catalogue with filters and pagination
 */
export function useBooks(filters: Partial<GetBooksParams> = {}): UseBooksReturn {
  const isAllGenre = !filters.genre || (typeof filters.genre === "string" && filters.genre.toLowerCase() === "all");

  const normalizedFilters: GetBooksParams = {
    search: filters.search || undefined,
    genre: !isAllGenre ? filters.genre : undefined,
    condition: filters.condition || undefined,
    status: filters.status || undefined,
    location: filters.location || undefined,
    maxPoints: filters.maxPoints && filters.maxPoints < 300 ? filters.maxPoints : undefined,
    sort: filters.sort || undefined,
    page: filters.page || 1,
    limit: filters.limit || 12,
  };

  const query = useQuery({
    queryKey: queryKeys.books.list(normalizedFilters),
    queryFn: () => fetchBooks(normalizedFilters),
    placeholderData: keepPreviousData,
  });

  return {
    books: query.data?.books ?? [],
    totalItems: query.data?.total ?? 0,
    totalPages: query.data?.totalPages ?? 1,
    genreCounts: query.data?.genreCounts,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    data: query.data,
    refetch: query.refetch,
  };
}

/**
 * Fetch a single book by ID
 */
export function useBookDetail(
  bookId: string | undefined | null,
  options?: { initialData?: IBook; enabled?: boolean }
) {
  return useQuery({
    queryKey: queryKeys.books.detail(bookId || ""),
    queryFn: () => fetchBookById(bookId!),
    enabled: Boolean(bookId) && (options?.enabled ?? true),
    initialData: options?.initialData,
  });
}

/**
 * Fetch history and ownership timeline for a book
 */
export function useBookHistory(
  bookId: string | undefined | null,
  options?: { initialData?: any; enabled?: boolean }
) {
  return useQuery({
    queryKey: queryKeys.books.timeline(bookId || ""),
    queryFn: () => fetchBookHistory(bookId!),
    enabled: Boolean(bookId) && (options?.enabled ?? true),
    initialData: options?.initialData,
  });
}

/**
 * Mutation to create a new book listing
 */
export function useCreateBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookPayload) => createBook(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.books.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.stats });
    },
  });
}

/**
 * Mutation to update an existing book listing
 */
export function useUpdateBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBookPayload }) =>
      updateBook(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.books.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.books.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
    },
  });
}

/**
 * Mutation to delete a book listing
 */
export function useDeleteBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => deleteBook(bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.books.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.stats });
    },
  });
}

/**
 * Mutation to request an exchange for a book
 */
export function useRequestBookExchange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => requestBookExchange(bookId),
    onSuccess: (_, bookId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.books.detail(bookId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.books.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
      queryClient.invalidateQueries({ queryKey: queryKeys.exchanges.all });
    },
  });
}
