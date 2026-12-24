import type { GetBooksParams } from "@/lib/api/books";
import type { GetExchangePointsParams } from "@/lib/api/exchangePoints";

/**
 * Centralized React Query key factory ensuring consistent cache invalidation
 * and deterministic key generation across all features.
 */
export const queryKeys = {
  books: {
    all: ["books"] as const,
    list: (filters: Partial<GetBooksParams> = {}) => ["books", "list", filters] as const,
    detail: (id: string) => ["books", "detail", id] as const,
    timeline: (id: string) => ["books", "timeline", id] as const,
  },
  profile: {
    current: ["profile"] as const,
    public: (userId: string) => ["profile", "public", userId] as const,
    stats: ["profile", "stats"] as const,
    transactions: ["profile", "transactions"] as const,
  },
  forum: {
    topics: (category?: string, search?: string) =>
      ["forum", "topics", { category: category || "all", search: search || "" }] as const,
    topic: (id: string) => ["forum", "topic", id] as const,
  },
  stalls: {
    all: ["stalls"] as const,
    list: (params: GetExchangePointsParams = {}) => ["stalls", "list", params] as const,
    detail: (id: string) => ["stalls", "detail", id] as const,
    my: ["stalls", "my"] as const,
  },
  exchanges: {
    all: ["exchanges"] as const,
    detail: (id: string) => ["exchanges", "detail", id] as const,
  },
  disputes: {
    all: ["disputes"] as const,
    detail: (id: string) => ["disputes", "detail", id] as const,
  },
  wallet: {
    transactions: ["wallet", "transactions"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
  },
  chat: {
    all: ["chat"] as const,
    conversations: () => ["chat", "conversations"] as const,
    messages: (conversationId: string) => ["chat", "messages", conversationId] as const,
  },
} as const;

export type QueryKeys = typeof queryKeys;
