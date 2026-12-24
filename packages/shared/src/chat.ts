export type MessageStatus = "sent" | "delivered" | "read";

export interface IChatMessage {
  _id: string;
  conversationId: string;      // ref: IConversation._id
  senderId: string;            // ref: IUser._id
  text: string;
  attachmentUrl?: string;
  status: MessageStatus;
  isDeleted: boolean;
  createdAt: Date;
}

export interface IConversation {
  _id: string;
  participants: string[];      // array of IUser._id (2 for DMs, N for groups)
  isGroup: boolean;
  groupName?: string;
  bookId?: string;             // optional: conversation about a specific book
  lastMessage?: {
    text: string;
    senderId: string;
    sentAt: Date;
  };
  unreadCounts: Record<string, number>; // { [userId]: count }
  createdAt: Date;
  updatedAt: Date;
}

