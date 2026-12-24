import { apiClient } from "./client";
import { IDashboardStats, IPointTransaction, IBook } from "@/types";
import { AuthUser } from "./auth";

// ── Profile ────────────────────────────────────────────────────────────────────

export interface ProfileResponse {
  user: AuthUser & {
    bio?: string;
    wishlist?: { bookId: IBook | string; addedAt: string }[];
    isVerified?: boolean;
    createdAt: string;
    updatedAt: string;
  };
  myListings: IBook[];
}

export async function fetchProfile(): Promise<ProfileResponse> {
  const { data } = await apiClient.get<ProfileResponse>("/users/me");
  return data;
}

export interface PublicProfileResponse {
  user: {
    _id: string;
    username: string;
    avatarUrl?: string;
    bio?: string;
    createdAt: string;
    pointsBalance: number;
    location?: any;
    isBanned: boolean;
  };
  activeListings: IBook[];
}

export async function fetchPublicProfile(userId: string): Promise<PublicProfileResponse> {
  const { data } = await apiClient.get<PublicProfileResponse>(`/users/public/${userId}`);
  return data;
}

export interface UpdateSecurityPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UpdatePreferencesPayload {
  notifyOnExchange: boolean;
  notifyOnMessage: boolean;
}

export async function updateSecurity(payload: UpdateSecurityPayload): Promise<{ message: string }> {
  const { data } = await apiClient.put<{ message: string }>("/users/me/security", payload);
  return data;
}

export async function updatePreferences(payload: UpdatePreferencesPayload): Promise<{ message: string; preferences: any }> {
  const { data } = await apiClient.put<{ message: string; preferences: any }>("/users/me/preferences", payload);
  return data;
}

export interface UpdateProfilePayload {
  username?: string;
  bio?: string;
  avatarUrl?: string | null;
  location?: {
    type: "Point";
    coordinates: [number, number];
    cityName?: string;
  };
}

export async function updateProfile(payload: UpdateProfilePayload): Promise<{ message: string; user: AuthUser }> {
  const { data } = await apiClient.put<{ message: string; user: AuthUser }>("/users/me", payload);
  return data;
}

export async function uploadAvatarImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("avatar", file);

  const { data } = await apiClient.post<{ url: string; message: string }>("/upload/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.url;
}

export async function toggleWishlist(bookId: string): Promise<{ message: string; wishlist: { bookId: string; addedAt: string }[] }> {
  const { data } = await apiClient.post<{ message: string; wishlist: { bookId: string; addedAt: string }[] }>("/users/me/wishlist", { bookId });
  return data;
}

// ── Dashboard Stats ────────────────────────────────────────────────────────────

export async function fetchDashboardStats(): Promise<IDashboardStats> {
  const { data } = await apiClient.get<IDashboardStats>("/users/me/dashboard");
  return data;
}

// ── Transactions ───────────────────────────────────────────────────────────────

export async function fetchTransactions(): Promise<{ transactions: IPointTransaction[] }> {
  const { data } = await apiClient.get<{ transactions: IPointTransaction[] }>("/users/me/transactions");
  return data;
}

export async function purchasePoints(points: number, amountUSD?: number): Promise<{ checkoutUrl: string }> {
  const { data } = await apiClient.post<{ checkoutUrl: string }>("/users/purchase-points", { points, amountUSD });
  return data;
}

export async function blockUser(userId: string): Promise<{ message: string; blockedUsers: string[] }> {
  const { data } = await apiClient.post<{ message: string; blockedUsers: string[] }>(`/users/me/blocks/${userId}`);
  return data;
}

export async function unblockUser(userId: string): Promise<{ message: string; blockedUsers: string[] }> {
  const { data } = await apiClient.delete<{ message: string; blockedUsers: string[] }>(`/users/me/blocks/${userId}`);
  return data;
}
