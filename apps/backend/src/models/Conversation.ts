import { Schema, model, Document } from "mongoose";
import type { IConversation } from "@booksexchange/shared";

export interface IConversationDoc extends Omit<IConversation, "_id">, Document {}

const ConversationSchema = new Schema(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User" }],
    isGroup:     { type: Boolean, default: false },
    groupName:   String,
    bookId:      { type: Schema.Types.ObjectId, ref: "Book" },
    lastMessage: { text: String, senderId: String, sentAt: Date },
    unreadCounts:{ type: Map, of: Number, default: {} },
  },
  { timestamps: true }
);

ConversationSchema.index({ participants: 1, updatedAt: -1 });

export const Conversation = model<IConversationDoc>("Conversation", ConversationSchema as any);
