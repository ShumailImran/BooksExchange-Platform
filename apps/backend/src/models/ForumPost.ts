import { Schema, model, Document, Types } from "mongoose";

const ForumPostSchema = new Schema(
  {
    topicId:         { type: Schema.Types.ObjectId, ref: "ForumTopic", required: true },
    parentPostId:    { type: Schema.Types.ObjectId, ref: "ForumPost", default: null },
    body:            { type: String, required: true },
    authorId:        { type: Schema.Types.ObjectId, ref: "User", required: true },
    isAnonymous:     { type: Boolean, default: false },
    flaggedForReview:{ type: Boolean, default: false },
    upvotes:         [{ type: Schema.Types.ObjectId, ref: "User" }],
    downvotes:       [{ type: Schema.Types.ObjectId, ref: "User" }],
    replyCount:      { type: Number, default: 0 },
    isDeleted:       { type: Boolean, default: false },
    editHistory:     [{ body: String, editedAt: Date }],
  },
  { timestamps: true }
);

ForumPostSchema.index({ topicId: 1, parentPostId: 1, isDeleted: 1 });
ForumPostSchema.index({ flaggedForReview: 1, isDeleted: 1, updatedAt: -1 });

export interface IForumPostDoc extends Document {
  topicId: Types.ObjectId;
  parentPostId: Types.ObjectId | null;
  body: string;
  authorId: Types.ObjectId | { username: string; avatarUrl: string | null };
  isAnonymous: boolean;
  flaggedForReview: boolean;
  upvotes: Types.ObjectId[];
  downvotes: Types.ObjectId[];
  replyCount: number;
  isDeleted: boolean;
  editHistory: { body: string; editedAt: Date }[];
  createdAt: Date;
  updatedAt: Date;
}

export const ForumPost = model<IForumPostDoc>("ForumPost", ForumPostSchema as any);
