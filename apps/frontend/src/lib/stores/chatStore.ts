"use client";

import { create } from "zustand";

interface ChatUIState {
  activeConversationId: string | null;
  drafts: Record<string, string>; // conversationId -> draft message text

  // Actions
  setActiveConversationId: (id: string | null) => void;
  setDraft: (conversationId: string, text: string) => void;
  clearDraft: (conversationId: string) => void;
}

/**
 * Pure client UI store for chat interface state.
 * Server state (conversations, messages) is managed exclusively via TanStack React Query (`useChat`),
 * and WebSocket connections are handled via the singleton `socketClient` and `useChatSocket`.
 */
export const useChatStore = create<ChatUIState>((set) => ({
  activeConversationId: null,
  drafts: {},

  setActiveConversationId: (id) => set({ activeConversationId: id }),

  setDraft: (conversationId, text) =>
    set((state) => ({
      drafts: {
        ...state.drafts,
        [conversationId]: text,
      },
    })),

  clearDraft: (conversationId) =>
    set((state) => {
      const nextDrafts = { ...state.drafts };
      delete nextDrafts[conversationId];
      return { drafts: nextDrafts };
    }),
}));
