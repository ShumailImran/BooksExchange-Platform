import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchExchanges,
  acceptExchange,
  declineExchange,
  dropOffExchange,
  pickupExchange,
} from "@/lib/api/exchanges";
import { queryKeys } from "./queryKeys";
import { useAuthStore } from "@/lib/stores/authStore";

/**
 * Fetch all exchanges for current user
 */
export function useExchanges(options: { enabled?: boolean } = {}) {
  const token = useAuthStore((state) => state.token);
  const isEnabled = options.enabled !== undefined ? options.enabled : Boolean(token);

  return useQuery({
    queryKey: queryKeys.exchanges.all,
    queryFn: () => fetchExchanges(),
    enabled: isEnabled,
  });
}

/**
 * Mutation to accept an exchange request
 */
export function useAcceptExchange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => acceptExchange(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.exchanges.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
    },
  });
}

/**
 * Mutation to decline an exchange request
 */
export function useDeclineExchange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => declineExchange(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.exchanges.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
    },
  });
}

/**
 * Mutation to drop off a book for exchange
 */
export function useDropOffExchange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => dropOffExchange(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.exchanges.all });
    },
  });
}

/**
 * Mutation to mark a book as picked up from exchange
 */
export function usePickupExchange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => pickupExchange(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.exchanges.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.current });
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.transactions });
    },
  });
}
