import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchProfile,
  fetchPublicProfile,
  fetchDashboardStats,
  updateProfile,
  toggleWishlist,
  updatePreferences,
  updateSecurity,
  UpdateProfilePayload,
  UpdateSecurityPayload,
  UpdatePreferencesPayload,
} from "@/lib/api/users";
import { queryKeys } from "./queryKeys";
import { useAuthStore } from "@/lib/stores/authStore";

/**
 * Fetch current authenticated user's profile and active listings
 */
export function useProfile(options: { enabled?: boolean } = {}) {
  const token = useAuthStore((state) => state.token);
  const isEnabled = options.enabled !== undefined ? options.enabled : Boolean(token);

  return useQuery({
    queryKey: queryKeys.profile.current,
    queryFn: () => fetchProfile(),
    enabled: isEnabled,
  });
}

/**
 * Fetch a public user's profile by ID
 */
export function usePublicProfile(userId: string | undefined | null) {
  return useQuery({
    queryKey: queryKeys.profile.public(userId || ""),
    queryFn: () => fetchPublicProfile(userId!),
    enabled: Boolean(userId),
  });
}

/**
 * Fetch dashboard overview statistics
 */
export function useDashboardStats(options: { enabled?: boolean } = {}) {
  const token = useAuthStore((state) => state.token);
  const isEnabled = options.enabled !== undefined ? options.enabled : Boolean(token);

  return useQuery({
    queryKey: queryKeys.profile.stats,
    queryFn: () => fetchDashboardStats(),
    enabled: isEnabled,
  });
}

/**
 * Mutation to update user profile
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateProfile(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
      queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      useAuthStore.setState({ user: data.user });
    },
  });
}

/**
 * Mutation to toggle a book in user's wishlist
 */
export function useWishlistMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => toggleWishlist(bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
    },
  });
}

/**
 * Mutation to update user security credentials (password change)
 */
export function useUpdateSecurity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateSecurityPayload) => updateSecurity(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
    },
  });
}

/**
 * Mutation to update user notification preferences
 */
export function useUpdatePreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdatePreferencesPayload) => updatePreferences(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
      const currentUser = useAuthStore.getState().user;
      if (currentUser && data.preferences) {
        useAuthStore.setState({ user: { ...currentUser, preferences: data.preferences } });
      }
    },
  });
}
