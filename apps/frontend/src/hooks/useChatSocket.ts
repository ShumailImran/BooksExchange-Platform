"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  connectSocket,
  joinConversation,
  leaveConversation,
  subscribeToMessages,
  getSocket,
} from "@/lib/socket/socketClient";
import { useAuthStore } from "@/lib/stores/authStore";
import { queryKeys } from "./queryKeys";
import type { PopulatedChatMessage, PopulatedConversation } from "@/lib/api/chat";

interface UseChatSocketOptions {
  conversationId?: string;
}

/**
 * Reactive hook to manage Socket.IO connection and room subscriptions.
 * Updates TanStack Query cache automatically on incoming real-time messages.
 */
export function useChatSocket(options: UseChatSocketOptions = {}) {
  const { conversationId } = options;
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [isConnected, setIsConnected] = useState<boolean>(() => {
    const s = getSocket();
    return Boolean(s?.connected);
  });

  useEffect(() => {
    if (!isAuthenticated || !token) {
      return;
    }

    const socket = connectSocket(token);
    if (!socket) return;

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    setIsConnected(socket.connected);
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    // Join conversation room if conversationId is specified
    if (conversationId) {
      joinConversation(conversationId);
    }

    // Subscribe to new real-time messages
    const unsubscribe = subscribeToMessages((message: PopulatedChatMessage) => {
      // 1. Update the message cache for the conversation
      queryClient.setQueryData<PopulatedChatMessage[]>(
        queryKeys.chat.messages(message.conversationId),
        (old = []) => {
          if (old.some((m) => m._id === message._id)) return old;
          return [...old, message];
        }
      );

      // 2. Update conversation list preview and re-sort by recency
      queryClient.setQueryData<PopulatedConversation[]>(
        queryKeys.chat.conversations(),
        (old = []) => {
          return old
            .map((c) =>
              c._id === message.conversationId
                ? {
                    ...c,
                    lastMessage: {
                      text: message.text,
                      senderId: message.senderId._id,
                      sentAt: message.createdAt,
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
    });

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      if (conversationId) {
        leaveConversation(conversationId);
      }
      unsubscribe();
    };
  }, [conversationId, isAuthenticated, token, queryClient]);

  return { isConnected };
}
