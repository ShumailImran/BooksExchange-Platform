"use client";

import { create } from "zustand";
import {
  AuthUser,
  loginUser,
  registerUser,
  logoutUser,
  refreshAccessToken,
  fetchCurrentUser,
  LoginPayload,
  RegisterPayload,
} from "../api/auth";
import { configureAuthBridge } from "../api/client";

interface AuthState {
  user: AuthUser | null;
  token: string | null; // IN-MEMORY ONLY (Never saved to localStorage to prevent XSS theft)
  isAuthenticated: boolean;
  isLoading: boolean;

  /** Hydrate auth on app boot via silent /auth/refresh cookie */
  hydrate: () => Promise<void>;
  /** Login with email + password */
  login: (payload: LoginPayload) => Promise<void>;
  /** Register a new account */
  register: (payload: RegisterPayload) => Promise<void>;
  /** Logout and clear state */
  logout: () => Promise<void>;
  /** Silently refresh the access token */
  refresh: () => Promise<string | null>;
  /** Set in-memory access token (used by interceptors/refresh) */
  setToken: (token: string | null) => void;
  /** Clear all auth state */
  clearAuth: () => void;
  /** Update points balance locally */
  updatePoints: (newBalance: number) => void;
  /** Update blocked users locally */
  updateBlockedUsers: (blockedUsers: string[]) => void;
}

let hydratePromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  hydrate: async () => {
    if (hydratePromise) return hydratePromise;

    hydratePromise = (async () => {
      try {
        // Attempt silent refresh via httpOnly cookie on boot
        const { token } = await refreshAccessToken();
        const { user } = await fetchCurrentUser();
        // Atomic single state update — eliminates intermediate subscriber transitions
        set({ token, user, isAuthenticated: true, isLoading: false });
      } catch {
        // Unauthenticated / expired refresh cookie — clear state cleanly
        set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      } finally {
        hydratePromise = null;
      }
    })();

    return hydratePromise;
  },

  login: async (payload) => {
    const { token, user } = await loginUser(payload);
    // JWT stored strictly in Zustand memory
    set({ user, token, isAuthenticated: true, isLoading: false });
    broadcastAuthEvent({ type: "LOGIN" });
  },

  register: async (payload) => {
    await registerUser(payload);
    // Strict Flow: Registration no longer automatically logs the user in.
    // They must verify their email before they can login.
  },

  logout: async () => {
    try {
      await logoutUser();
    } catch {
      // Logout API call may fail, but we still clear in-memory state
    }
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    broadcastAuthEvent({ type: "LOGOUT" });
  },

  refresh: async () => {
    try {
      const { token } = await refreshAccessToken();
      set({ token });
      return token;
    } catch {
      get().clearAuth();
      return null;
    }
  },

  setToken: (token) => {
    set({ token });
  },

  clearAuth: () => {
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    broadcastAuthEvent({ type: "LOGOUT" });
  },

  updatePoints: (newBalance) => {
    set((state) => ({
      user: state.user ? { ...state.user, pointsBalance: newBalance } : null,
    }));
  },

  updateBlockedUsers: (blockedUsers) => {
    set((state) => ({
      user: state.user ? { ...state.user, blockedUsers } : null,
    }));
  },
}));

// Wire up the client auth bridge so apiClient can access in-memory tokens and perform silent refresh
configureAuthBridge({
  getToken: () => useAuthStore.getState().token,
  setToken: (token) => useAuthStore.getState().setToken(token),
  clearAuth: () => useAuthStore.getState().clearAuth(),
});

// ── Multi-Tab Cross-Tab Auth Synchronization (AUTH-04) ──────────────────────
type AuthSyncMessage = { type: "LOGOUT" } | { type: "LOGIN" };

const AUTH_CHANNEL_NAME = "bx_auth_channel";
const AUTH_SYNC_STORAGE_KEY = "bx_auth_sync";

const broadcastAuthEvent = (message: AuthSyncMessage) => {
  if (typeof window === "undefined") return;
  try {
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
      channel.postMessage(message);
      channel.close();
    }
    // Fallback for cross-tab synchronization in environments without BroadcastChannel
    localStorage.setItem(
      AUTH_SYNC_STORAGE_KEY,
      JSON.stringify({ ...message, t: Date.now() })
    );
  } catch {}
};

const handleAuthSync = (data: any) => {
  if (!data || typeof data !== "object") return;
  if (data.type === "LOGOUT") {
    // Clear local state without re-broadcasting
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  } else if (data.type === "LOGIN") {
    // Sibling tab re-hydrates session without re-broadcasting
    useAuthStore.getState().hydrate();
  }
};

if (typeof window !== "undefined") {
  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
    channel.onmessage = (event) => handleAuthSync(event.data);
  }
  window.addEventListener("storage", (event) => {
    if (event.key === AUTH_SYNC_STORAGE_KEY && event.newValue) {
      try {
        handleAuthSync(JSON.parse(event.newValue));
      } catch {}
    }
  });
}

