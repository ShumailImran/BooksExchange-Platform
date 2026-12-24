import { apiClient } from "./client";
import type { IConversation, IChatMessage } from "@booksexchange/shared";

// We extend the shared interfaces slightly to handle populated fields
export interface PopulatedConversation extends Omit<IConversation, "participants"> {
  participants: {
    _id: string;
    username: string;
    avatarUrl?: string;
  }[];
  bookId?: any; // populated book info if any
}

export interface PopulatedChatMessage extends Omit<IChatMessage, "senderId"> {
  senderId: {
    _id: string;
    username: string;
    avatarUrl?: string;
  };
}

export async function getConversations(): Promise<PopulatedConversation[]> {
  const res = await apiClient.get<{ conversations: PopulatedConversation[] }>("/chat/conversations");
  return res.data.conversations;
}

export async function startConversation(recipientId: string, bookId?: string): Promise<PopulatedConversation> {
  const res = await apiClient.post<{ conversation: PopulatedConversation }>("/chat/conversations", {
    recipientId,
    bookId,
  });
  return res.data.conversation;
}

export async function getMessages(conversationId: string): Promise<PopulatedChatMessage[]> {
  const res = await apiClient.get<{ messages: PopulatedChatMessage[] }>(`/chat/conversations/${conversationId}/messages`);
  return res.data.messages;
}

export async function sendMessage(conversationId: string, text: string, attachmentUrl?: string): Promise<PopulatedChatMessage> {
  const res = await apiClient.post<{ message: PopulatedChatMessage }>(`/chat/conversations/${conversationId}/messages`, {
    text,
    attachmentUrl,
  });
  return res.data.message;
}
