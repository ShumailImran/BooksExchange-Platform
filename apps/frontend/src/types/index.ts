import type {
  IBook as ISharedBook,
  IExchangePoint as ISharedExchangePoint,
  IExchange as ISharedExchange,
  INotificationBackend,
} from "@booksexchange/shared";

// Re-export canonical domain types from shared package
export type {
  BookCondition,
  BookStatus,
  UserRole,
  ILocation,
  IWishlistItem,
  IUser,
  PublicUser,
  ITimelineNode,
  IBookHistory,
  IContactDetails,
  IGeoPoint,
  IStallTiming,
  ForumCategory,
  IForumTopic,
  IForumPost,
  IChatMessage,
  IConversation,
  DisputeReason,
  DisputeStatus,
  IDispute,
  IExchange,
  INotificationBackend,
} from "@booksexchange/shared";

// Aliases for convenient frontend consumption
export type ExchangeStatus = ISharedExchange["status"];
export type NotificationType = INotificationBackend["type"];

/**
 * Populated user summary returned in book and stall relations
 */
export interface IUserSummary {
  _id: string;
  username: string;
  avatarUrl?: string;
  rating?: number;
}

/**
 * Frontend representation of a Book (JSON-serialized dates and populated owner)
 */
export interface IBook
  extends Omit<ISharedBook, "ownerId" | "createdAt" | "updatedAt"> {
  ownerId: IUserSummary | string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Frontend representation of an Exchange Point / Stall (JSON-serialized dates and populated creator)
 */
export interface IExchangePoint
  extends Omit<ISharedExchangePoint, "creatorId" | "createdAt" | "updatedAt"> {
  creatorId: IUserSummary | string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Paginated books catalog API response
 */
export interface IBooksResponse {
  books: IBook[];
  total: number;
  page: number;
  totalPages: number;
  genreCounts?: Record<string, number>;
}

/**
 * Public exchange points API response
 */
export interface IExchangePointsResponse {
  exchangePoints: IExchangePoint[];
}

/**
 * Admin exchange points API response with status counters
 */
export interface IAdminExchangePointsResponse {
  exchangePoints: IExchangePoint[];
  counts: {
    pendingCount: number;
    approvedCount: number;
    rejectedCount: number;
    totalCount: number;
  };
}

/**
 * User point transaction entry
 */
export interface IPointTransaction {
  _id: string;
  userId: string;
  amount: number;
  reason:
    | "welcome_bonus"
    | "book_listed"
    | "exchange_spent"
    | "exchange_earned"
    | "points_purchased"
    | "dispute_refund";
  referenceId?: string;
  stripeSessionId?: string;
  status?: "pending" | "completed";
  balanceAfter: number;
  createdAt: string;
}

/**
 * Dashboard aggregate metrics
 */
export interface IDashboardStats {
  totalListings: number;
  activeListings: number;
  booksAcquired: number;
  totalEarned: number;
  totalSpent: number;
  recentTransactions: IPointTransaction[];
}

/**
 * Frontend Notification shape matching UI components
 */
export interface INotification {
  _id: string;
  title: string;
  message: string;
  type: "exchange" | "points" | "system" | "forum" | "chat";
  link?: string;
  isRead: boolean;
  createdAt: string;
}
