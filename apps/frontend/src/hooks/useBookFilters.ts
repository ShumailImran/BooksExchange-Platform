"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition, useEffect, useMemo } from "react";

export interface BookFilters {
  search: string;
  genre: string;
  condition: string;
  location: string;
  maxPoints: number;
  sort: string;
  page: number;
}

export interface UseBookFiltersReturn extends BookFilters {
  selectedGenres: string[];
  searchInput: string;
  setSearchInput: (v: string) => void;
  setGenre: (genre: string) => void;
  toggleGenre: (genre: string) => void;
  removeGenre: (genre: string) => void;
  clearGenres: () => void;
  setCondition: (condition: string) => void;
  setLocation: (location: string) => void;
  setMaxPoints: (points: number) => void;
  setSort: (sort: string) => void;
  setPage: (page: number) => void;
  reset: () => void;
  isPending: boolean;
  hasActiveFilters: boolean;
}

export function useBookFilters(): UseBookFiltersReturn {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Derive filter values directly from URL
  const search = searchParams.get("search") ?? "";
  const genre = searchParams.get("genre") ?? "";
  const condition = searchParams.get("condition") ?? "";
  const location = searchParams.get("location") ?? "";
  const maxPoints = parseInt(searchParams.get("maxPoints") ?? "300", 10);
  const sort = searchParams.get("sort") ?? "recent";
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  // Parse multi-select genres from comma-delimited URL param
  const selectedGenres = useMemo(() => {
    if (!genre || genre.toLowerCase() === "all") return [];
    return genre
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean);
  }, [genre]);

  // Local buffer for debouncing search input
  const [searchInput, setSearchInput] = useState(search);

  // Keep debounce buffer in sync when URL changes
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = useCallback(
    (
      partial: Partial<{
        search: string;
        genre: string;
        condition: string;
        location: string;
        maxPoints: number;
        sort: string;
        page: number;
      }>
    ) => {
      const params = new URLSearchParams(searchParams.toString());

      if ("search" in partial) {
        partial.search ? params.set("search", partial.search) : params.delete("search");
      }
      if ("genre" in partial) {
        partial.genre && partial.genre.toLowerCase() !== "all"
          ? params.set("genre", partial.genre)
          : params.delete("genre");
      }
      if ("condition" in partial) {
        partial.condition ? params.set("condition", partial.condition) : params.delete("condition");
      }
      if ("location" in partial) {
        partial.location ? params.set("location", partial.location) : params.delete("location");
      }
      if ("maxPoints" in partial) {
        partial.maxPoints && partial.maxPoints < 300
          ? params.set("maxPoints", String(partial.maxPoints))
          : params.delete("maxPoints");
      }
      if ("sort" in partial) {
        partial.sort && partial.sort !== "recent"
          ? params.set("sort", partial.sort)
          : params.delete("sort");
      }
      if ("page" in partial) {
        (partial.page ?? 1) > 1
          ? params.set("page", String(partial.page))
          : params.delete("page");
      }

      startTransition(() => {
        // Prevent scroll to top when updating filter params
        router.push(`/books?${params.toString()}`, { scroll: false });
      });
    },
    [router, searchParams]
  );

  // Debounce search input
  useEffect(() => {
    if (searchInput === search) return;
    const timer = setTimeout(() => {
      updateParams({ search: searchInput, page: 1 });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  const setGenre = useCallback(
    (g: string) => updateParams({ genre: g, page: 1 }),
    [updateParams]
  );

  const toggleGenre = useCallback(
    (g: string) => {
      const exists = selectedGenres.some((item) => item.toLowerCase() === g.toLowerCase());
      const next = exists
        ? selectedGenres.filter((item) => item.toLowerCase() !== g.toLowerCase())
        : [...selectedGenres, g];
      updateParams({ genre: next.join(","), page: 1 });
    },
    [selectedGenres, updateParams]
  );

  const removeGenre = useCallback(
    (g: string) => {
      const next = selectedGenres.filter((item) => item.toLowerCase() !== g.toLowerCase());
      updateParams({ genre: next.join(","), page: 1 });
    },
    [selectedGenres, updateParams]
  );

  const clearGenres = useCallback(() => {
    updateParams({ genre: "", page: 1 });
  }, [updateParams]);

  const setCondition = useCallback(
    (c: string) => updateParams({ condition: c, page: 1 }),
    [updateParams]
  );

  const setLocation = useCallback(
    (l: string) => updateParams({ location: l, page: 1 }),
    [updateParams]
  );

  const setMaxPoints = useCallback(
    (pts: number) => updateParams({ maxPoints: pts, page: 1 }),
    [updateParams]
  );

  const setSort = useCallback(
    (s: string) => updateParams({ sort: s, page: 1 }),
    [updateParams]
  );

  const setPage = useCallback(
    (p: number) => updateParams({ page: p }),
    [updateParams]
  );

  const hasActiveFilters = Boolean(
    search ||
      selectedGenres.length > 0 ||
      (genre && genre.toLowerCase() !== "all") ||
      condition ||
      location ||
      maxPoints < 300 ||
      sort !== "recent"
  );

  const reset = useCallback(() => {
    if (!hasActiveFilters && !searchInput) return;
    setSearchInput("");
    startTransition(() => {
      router.push("/books", { scroll: false });
    });
  }, [router, hasActiveFilters, searchInput]);

  return {
    search,
    genre,
    selectedGenres,
    condition,
    location,
    maxPoints,
    sort,
    page,
    searchInput,
    setSearchInput,
    setGenre,
    toggleGenre,
    removeGenre,
    clearGenres,
    setCondition,
    setLocation,
    setMaxPoints,
    setSort,
    setPage,
    reset,
    isPending,
    hasActiveFilters,
  };
}
