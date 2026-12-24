"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "./queryKeys";
import {
  getConversations,
  getMessages,
  sendMessage,
  startConversation,
  type PopulatedConversation,
  type PopulatedChatMessage,
} from "@/lib/api/chat";
import { useAuthStore } from "@/lib/stores/authStore";

/**
 * Hook to fetch the current user's conversation threads.
 */
export function useConversations(options?: { enabled?: boolean }) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: queryKeys.chat.conversations(),
    queryFn: getConversations,
    enabled: Boolean(token) && (options?.enabled ?? true),
    staleTime: 1000 * 30, // 30s freshness, kept up to date via WebSockets
  });
}

/**
 * Hook to fetch messages for a specific conversation.
 */
export function useMessages(conversationId: string, options?: { enabled?: boolean }) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: queryKeys.chat.messages(conversationId),
    queryFn: () => getMessages(conversationId),
    enabled: Boolean(token && conversationId) && (options?.enabled ?? true),
    staleTime: 1000 * 60, // 1m freshness, kept up to date via WebSockets
  });
}

/**
 * Mutation hook to send a message within a conversation.
 * Updates both the conversation message cache and the conversations list preview.
 */
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      conversationId,
      text,
      attachmentUrl,
    }: {
      conversationId: string;
      text: string;
      attachmentUrl?: string;
    }) => sendMessage(conversationId, text, attachmentUrl),
    onSuccess: (newMessage, variables) => {
      // 1. Optimistically append message to the messages cache (deduplicated by _id)
      queryClient.setQueryData<PopulatedChatMessage[]>(
        queryKeys.chat.messages(variables.conversationId),
        (old = []) => {
          if (old.some((m) => m._id === newMessage._id)) return old;
          return [...old, newMessage];
        }
      );

      // 2. Update last message in the conversations list preview and sort to top
      queryClient.setQueryData<PopulatedConversation[]>(
        queryKeys.chat.conversations(),
        (old = []) => {
          return old
            .map((c) =>
              c._id === variables.conversationId
                ? {
                    ...c,
                    lastMessage: {
                      text: newMessage.text,
                      senderId: newMessage.senderId._id,
                      sentAt: newMessage.createdAt,
                    },
                    updatedAt: new Date().toISOString() as any,
                  }
                : c
            )
            .sort(
              (a, b) =>
                new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            );
        }
      );
    },
  });
}

/**
 * Mutation hook to start or retrieve an existing conversation with a user.
 */
export function useStartConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      recipientId,
      bookId,
    }: {
      recipientId: string;
      bookId?: string;
    }) => startConversation(recipientId, bookId),
    onSuccess: (newConvo) => {
      // Add conversation if it doesn't exist yet
      queryClient.setQueryData<PopulatedConversation[]>(
        queryKeys.chat.conversations(),
        (old = []) => {
          const exists = old.some((c) => c._id === newConvo._id);
          return exists ? old : [newConvo, ...old];
        }
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.chat.conversations() });
    },
  });
}
