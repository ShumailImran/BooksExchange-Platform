import { Schema, model, Document } from "mongoose";
import type { IChatMessage } from "@booksexchange/shared";

export interface IChatMessageDoc extends Omit<IChatMessage, "_id">, Document {}

const ChatMessageSchema = new Schema(
  {
    conversationId:{ type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    senderId:      { type: Schema.Types.ObjectId, ref: "User", required: true },
    text:          { type: String, required: true },
    attachmentUrl: String,
    status:        { type: String, enum: ["sent","delivered","read"], default: "sent" },
    isDeleted:     { type: Boolean, default: false },
  },
  { timestamps: true }
);

ChatMessageSchema.index({ conversationId: 1, createdAt: -1 });

export const ChatMessage = model<IChatMessageDoc>("ChatMessage", ChatMessageSchema as any);
