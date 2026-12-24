import { apiClient, getSharedRefreshPromise } from "./client";

// ── Types ──────────────────────────────────────────────────────────────────────
export interface AuthUser {
  _id: string;
  username: string;
  email: string;
  pointsBalance: number;
  role: "member" | "moderator" | "admin";
  avatarUrl?: string;
  location?: {
    type: "Point";
    coordinates: [number, number];
    cityName?: string;
  };
  isVerified?: boolean;
  preferences?: {
    emailNotifications?: boolean;
    locationPrivacy?: "public" | "city_only" | "hidden";
    notifyOnExchange?: boolean;
    notifyOnMessage?: boolean;
  };
  blockedUsers?: string[];
}

export interface AuthResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  user: AuthUser;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  location?: {
    type: "Point";
    coordinates: [number, number];
    cityName?: string;
  };
}

export interface LoginPayload {
  email: string;
  password: string;
}

// ── API Functions ──────────────────────────────────────────────────────────────

export async function registerUser(payload: RegisterPayload): Promise<RegisterResponse> {
  const { data } = await apiClient.post<RegisterResponse>("/auth/register", payload);
  return data;
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
  return data;
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const { data } = await apiClient.post<{ message: string }>("/auth/forgot-password", { email });
  return data;
}

export async function resetPassword(token: string, password: string): Promise<{ message: string }> {
  const { data } = await apiClient.post<{ message: string }>("/auth/reset-password", { token, password });
  return data;
}

export async function refreshAccessToken(): Promise<{ token: string }> {
  const token = await getSharedRefreshPromise();
  return { token };
}

export async function logoutUser(): Promise<{ message: string }> {
  const { data } = await apiClient.post<{ message: string }>("/auth/logout");
  return data;
}

export async function fetchCurrentUser(): Promise<{ user: AuthUser }> {
  const { data } = await apiClient.get<{ user: AuthUser }>("/auth/me");
  return data;
}

export async function verifyEmail(token: string): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/verify-email", { token });
  return data;
}
