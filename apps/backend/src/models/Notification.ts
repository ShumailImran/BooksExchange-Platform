import { Schema, model, Document } from "mongoose";
import type { INotificationBackend } from "@booksexchange/shared";

export interface INotificationDoc extends Omit<INotificationBackend, "_id">, Document {}

const NotificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ["exchange", "points", "system", "forum", "chat"], required: true },
    link: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, isRead: 1 });
NotificationSchema.index({ createdAt: -1 });

export const Notification = model<INotificationDoc>("Notification", NotificationSchema as any);
