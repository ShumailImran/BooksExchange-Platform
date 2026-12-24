export type ForumCategory =
  | "General"
  | "Reviews"
  | "Recommendations"
  | "Trending"
  | "Events"
  | "Help";

export interface IForumTopic {
  _id: string;
  title: string;
  category: ForumCategory;
  bookId?: string;             // optional book reference
  authorId: string;            // ref: IUser._id
  isAnonymous: boolean;
  isPinned: boolean;
  isLocked: boolean;
  flaggedForReview: boolean;
  viewCount: number;
  replyCount: number;
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IForumPost {
  _id: string;
  topicId: string;             // ref: IForumTopic._id
  parentPostId?: string;       // optional ref: IForumPost._id for sub-threading
  body: string;
  authorId: string;            // ref: IUser._id
  isAnonymous: boolean;
  flaggedForReview: boolean;
  upvotes: string[];           // array of User IDs
  downvotes: string[];
  replyCount: number;
  isDeleted: boolean;
  editHistory: { body: string; editedAt: Date }[];
  createdAt: Date;
  updatedAt: Date;
}

