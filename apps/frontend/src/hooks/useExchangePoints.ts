import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchExchangePoints,
  fetchExchangePointById,
  fetchMyExchangePoints,
  createExchangePoint,
  updateMyExchangePoint,
  withdrawMyExchangePoint,
  GetExchangePointsParams,
  CreateExchangePointData,
  UpdateMyExchangePointData,
} from "@/lib/api/exchangePoints";
import { queryKeys } from "./queryKeys";

/**
 * Fetch public exchange points / stalls
 */
export function useStalls(params: GetExchangePointsParams = {}) {
  return useQuery({
    queryKey: queryKeys.stalls.list(params),
    queryFn: () => fetchExchangePoints(params),
  });
}

/**
 * Fetch details of a specific stall
 */
export function useStallDetail(id: string | undefined | null) {
  return useQuery({
    queryKey: queryKeys.stalls.detail(id || ""),
    queryFn: () => fetchExchangePointById(id!),
    enabled: Boolean(id),
  });
}

/**
 * Fetch stalls registered by current authenticated user
 */
export function useMyStalls() {
  return useQuery({
    queryKey: queryKeys.stalls.my,
    queryFn: () => fetchMyExchangePoints(),
  });
}

/**
 * Mutation to register a new exchange point stall
 */
export function useCreateStall() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateExchangePointData) => createExchangePoint(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stalls.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stalls.my });
    },
  });
}

/**
 * Mutation to update creator's exchange point stall
 */
export function useUpdateStall() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateMyExchangePointData }) =>
      updateMyExchangePoint(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stalls.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stalls.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.stalls.my });
    },
  });
}

/**
 * Mutation to withdraw / delete creator's exchange point stall
 */
export function useWithdrawStall() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => withdrawMyExchangePoint(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stalls.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stalls.my });
    },
  });
}
