import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchTransactions, purchasePoints } from "@/lib/api/users";
import { queryKeys } from "./queryKeys";
import { useAuthStore } from "@/lib/stores/authStore";

/**
 * Fetch point transaction history for current user
 */
export function useWalletTransactions() {
  const token = useAuthStore((state) => state.token);

  return useQuery({
    queryKey: queryKeys.wallet.transactions,
    queryFn: () => fetchTransactions(),
    enabled: Boolean(token),
  });
}

/**
 * Mutation to initiate Stripe checkout for point purchases
 */
export function usePurchasePoints() {
  return useMutation({
    mutationFn: ({ points, amountUSD }: { points: number; amountUSD?: number }) =>
      purchasePoints(points, amountUSD),
  });
}
