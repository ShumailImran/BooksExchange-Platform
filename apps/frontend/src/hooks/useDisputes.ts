import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchMyDisputes,
  fetchDisputeById,
  createDispute,
  CreateDisputePayload,
} from "@/lib/api/disputes";
import { queryKeys } from "./queryKeys";
import { useAuthStore } from "@/lib/stores/authStore";

/**
 * Fetch disputes submitted by or against current user
 */
export function useDisputes(options: { enabled?: boolean } = {}) {
  const token = useAuthStore((state) => state.token);
  const isEnabled = options.enabled !== undefined ? options.enabled : Boolean(token);

  return useQuery({
    queryKey: queryKeys.disputes.all,
    queryFn: () => fetchMyDisputes(),
    enabled: isEnabled,
  });
}

/**
 * Fetch single dispute details and timeline
 */
export function useDisputeDetail(id: string | undefined | null, options: { enabled?: boolean } = {}) {
  const token = useAuthStore((state) => state.token);
  const isEnabled = options.enabled !== undefined ? options.enabled : (Boolean(id) && Boolean(token));

  return useQuery({
    queryKey: queryKeys.disputes.detail(id || ""),
    queryFn: () => fetchDisputeById(id!),
    enabled: isEnabled,
  });
}

/**
 * Mutation to file a new dispute
 */
export function useCreateDispute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDisputePayload) => createDispute(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.disputes.all });
    },
  });
}
