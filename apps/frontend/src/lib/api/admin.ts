import { apiClient } from "./client";

export interface AdminStats {
  totalUsers: number;
  newUsersThisWeek: number;
  flaggedContentCount: number;
  openDisputesCount: number;
  overdueDisputesCount: number;
  pendingStallsCount: number;
}

export interface ModerationQueueItem {
  id: string;
  _id: string;
  type: "topic" | "post";
  title: string;
  category: string;
  bodySnippet?: string;
  author: string;
  reason: string;
  reportedBy: string;
  status: "Pending" | "Resolved";
  createdAt: string;
}

export interface DisputeQueueItem {
  id: string;
  _id: string;
  bookTitle: string;
  reason: string;
  description: string;
  initiator: string;
  accused: string;
  status: "Overdue" | "In review" | "Open";
  createdAt: string;
}

export interface StallQueueItem {
  id: string;
  _id: string;
  name: string;
  address?: string;
  city?: string;
  submittedBy: string;
  status: "Pending";
  createdAt: string;
}

export interface FarmingAlertItem {
  id: string;
  accounts: string;
  pattern: string;
  pointsAtRisk: string;
  status: string;
}

export interface AdminOverviewData {
  stats: AdminStats;
  queues: {
    moderation: ModerationQueueItem[];
    disputes: DisputeQueueItem[];
    stalls: StallQueueItem[];
    farming: FarmingAlertItem[];
  };
}

export interface AdminUserItem {
  _id: string;
  username: string;
  email: string;
  role: "member" | "moderator" | "admin";
  pointsBalance: number;
  isBanned: boolean;
  isVerified: boolean;
  avatarUrl?: string;
  createdAt: string;
}

export interface AdminUsersResponse {
  users: AdminUserItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ── Admin API Methods ─────────────────────────────────────────────────────────

export const getAdminOverview = async (): Promise<AdminOverviewData> => {
  const { data } = await apiClient.get<AdminOverviewData>("/admin/overview");
  return data;
};

export const getAdminUsers = async (params?: {
  search?: string;
  role?: string;
  isBanned?: string;
  page?: number;
  limit?: number;
}): Promise<AdminUsersResponse> => {
  const { data } = await apiClient.get<AdminUsersResponse>("/admin/users", { params });
  return data;
};

export const toggleUserBan = async (userId: string): Promise<{ message: string; isBanned: boolean }> => {
  const { data } = await apiClient.patch<{ message: string; isBanned: boolean }>(`/admin/users/${userId}/ban`);
  return data;
};

export const getAdminModeration = async (): Promise<{ topics: any[]; posts: any[] }> => {
  const { data } = await apiClient.get<{ topics: any[]; posts: any[] }>("/admin/moderation");
  return data;
};

export const resolveModerationItem = async (
  type: "topic" | "post",
  id: string,
  action: "approve" | "remove"
): Promise<{ message: string }> => {
  const { data } = await apiClient.patch<{ message: string }>(`/admin/moderation/${type}/${id}`, { action });
  return data;
};

export const getAdminDisputes = async (status?: string): Promise<{ disputes: any[] }> => {
  const { data } = await apiClient.get<{ disputes: any[] }>("/admin/disputes", {
    params: status ? { status } : undefined,
  });
  return data;
};

export const resolveDispute = async (
  id: string,
  status: string,
  resolution: string
): Promise<{ message: string; dispute: any }> => {
  const { data } = await apiClient.patch<{ message: string; dispute: any }>(`/admin/disputes/${id}/resolve`, {
    status,
    resolution,
  });
  return data;
};

export const updateAdminStallStatus = async (
  id: string,
  status: "approved" | "rejected",
  reason?: string
): Promise<{ message: string; stall: any }> => {
  const { data } = await apiClient.patch<{ message: string; stall: any }>(`/admin/stalls/${id}/status`, {
    status,
    reason,
  });
  return data;
};

export const handleAdminFarmingAlert = async (payload: {
  action: "freeze" | "revert_points" | "dismiss";
  user1Username?: string;
  user2Username?: string;
  pointsDeduction?: number;
}): Promise<{ message: string }> => {
  const { data } = await apiClient.post<{ message: string }>("/admin/farming/action", payload);
  return data;
};
