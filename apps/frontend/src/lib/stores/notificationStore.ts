"use client";

import { create } from "zustand";
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from "../api/notifications";
import { useAuthStore } from "./authStore";

export interface INotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  type?: "exchange" | "points" | "system" | "forum";
  link?: string;
}

interface NotificationState {
  notifications: INotification[];
  unreadCount: number;
  isLoading: boolean;
  loadNotifications: (force?: boolean) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearAll: () => void;
}

let inFlightPromise: Promise<void> | null = null;
let lastFetchedAt = 0;

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  loadNotifications: async (force = false) => {
    const { isAuthenticated, isLoading: authLoading, token } = useAuthStore.getState();
    if (authLoading || !isAuthenticated || !token) {
      return;
    }

    const now = Date.now();
    // Throttle: don't refetch if already fetched in the last 15s unless forced
    if (!force && now - lastFetchedAt < 15000 && get().notifications.length > 0) {
      return;
    }

    if (inFlightPromise) {
      return inFlightPromise;
    }

    inFlightPromise = (async () => {
      set({ isLoading: true });
      try {
        const backendNotifs = await fetchNotifications();
        lastFetchedAt = Date.now();
        const formattedNotifs: INotification[] = backendNotifs.map((n: any) => ({
          id: n._id,
          title: n.title,
          message: n.message,
          createdAt: n.createdAt,
          read: n.isRead,
          type: n.type,
          link: n.link,
        }));

        set({
          notifications: formattedNotifs,
          unreadCount: formattedNotifs.filter((n) => !n.read).length,
          isLoading: false,
        });
      } catch (error) {
        console.error("Failed to load notifications", error);
        set({ isLoading: false });
      } finally {
        inFlightPromise = null;
      }
    })();

    return inFlightPromise;
  },

  markAsRead: async (id: string) => {
    // Optimistic update
    const updated = get().notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    set({
      notifications: updated,
      unreadCount: updated.filter((n) => !n.read).length,
    });

    try {
      await markNotificationRead(id);
    } catch (error) {
      console.error("Failed to mark read on server", error);
    }
  },

  markAllAsRead: async () => {
    // Optimistic update
    const updated = get().notifications.map((n) => ({ ...n, read: true }));
    set({
      notifications: updated,
      unreadCount: 0,
    });

    try {
      await markAllNotificationsRead();
    } catch (error) {
      console.error("Failed to mark all read on server", error);
    }
  },

  clearAll: () => {
    lastFetchedAt = 0;
    set({ notifications: [], unreadCount: 0 });
  },
}));
