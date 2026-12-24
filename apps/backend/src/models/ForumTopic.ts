import { Schema, model, Document } from "mongoose";
import type { IForumTopic } from "@booksexchange/shared";

export interface IForumTopicDoc extends Omit<IForumTopic, "_id">, Document { }

const ForumTopicSchema = new Schema(
  {
    title: { type: String, required: true },
    category: { type: String, enum: ["General", "Reviews", "Recommendations", "Trending", "Events", "Help"], required: true },
    bookId: { type: Schema.Types.ObjectId, ref: "Book" },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isAnonymous: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    isLocked: { type: Boolean, default: false },
    flaggedForReview: { type: Boolean, default: false },
    viewCount: { type: Number, default: 0 },
    replyCount: { type: Number, default: 0 },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ForumTopic = model<IForumTopicDoc>("ForumTopic", ForumTopicSchema as any);
