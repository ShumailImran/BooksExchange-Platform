import { Request, Response, NextFunction } from "express";
import { ForumTopic } from "../models/ForumTopic";
import { ForumPost } from "../models/ForumPost";
import { AuthRequest } from "../middlewares/auth";

// Helper to strip user PII if anonymous
function sanitizeAnonymousAuthor(doc: any) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  if (obj.isAnonymous) {
    obj.authorId = { username: "Anonymous Reader", avatarUrl: null };
  }
  return obj;
}

// GET /api/forum/topics — List Forum Topics (Strips Anonymous Author PII)
export const getTopics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, search } = req.query;
    const query: any = {};
    if (category) query.category = category;
    if (search) query.title = { $regex: search as string, $options: "i" };

    const rawTopics = await ForumTopic.find(query)
      .populate("authorId", "username avatarUrl")
      .populate("bookId", "title author images")
      .sort({ isPinned: -1, lastActivityAt: -1 });

    const topics = rawTopics.map(sanitizeAnonymousAuthor);

    res.json({ topics });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/forum/topics — Create New Forum Discussion Topic
export const createTopic = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, category, bookId, isAnonymous } = req.body;
    if (!title || !category) {
      res.status(400).json({ message: "Title and category are required." });
      return;
    }

    const topic = await ForumTopic.create({
      title,
      category,
      bookId: bookId || undefined,
      authorId: req.userId,
      isAnonymous: Boolean(isAnonymous),
      lastActivityAt: new Date(),
    });

    res.status(201).json({ message: "Topic created successfully", topic: sanitizeAnonymousAuthor(topic) });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/forum/topics/:id/posts — Get Posts/Replies for Topic
export const getTopicPosts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const rawTopic = await ForumTopic.findById(req.params.id)
      .populate("authorId", "username avatarUrl")
      .populate("bookId", "title author images");

    if (!rawTopic) { res.status(404).json({ message: "Topic not found" }); return; }

    rawTopic.viewCount += 1;
    await rawTopic.save();

    const parentId = req.query.parentId as string | undefined;

    // Use aggregation to sort by upvotes array length, then by createdAt
    const rawPosts = await ForumPost.aggregate([
      { 
        $match: { 
          topicId: rawTopic._id, 
          parentPostId: parentId ? new (require("mongoose").Types.ObjectId)(parentId) : null,
          isDeleted: false 
        } 
      },
      {
        $addFields: { upvotesCount: { $size: { $ifNull: ["$upvotes", []] } } }
      },
      {
        $sort: { upvotesCount: -1, createdAt: 1 }
      }
    ]);

    // Populate authorId after aggregation
    await ForumPost.populate(rawPosts, { path: "authorId", select: "username avatarUrl" });

    const topic = sanitizeAnonymousAuthor(rawTopic);
    const posts = rawPosts.map(sanitizeAnonymousAuthor);

    res.json({ topic, posts });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/forum/topics/:id/posts — Reply to Topic with Moderation Guard
export const replyToTopic = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { body, isAnonymous, parentPostId } = req.body;
    if (!body) { res.status(400).json({ message: "Post content body is required." }); return; }

    const topic = await ForumTopic.findById(req.params.id);
    if (!topic) { res.status(404).json({ message: "Topic not found" }); return; }
    if (topic.isLocked) { res.status(403).json({ message: "Topic is locked." }); return; }

    if (parentPostId) {
      const parentPost = await ForumPost.findById(parentPostId);
      if (!parentPost || parentPost.topicId.toString() !== topic._id.toString()) {
        res.status(400).json({ message: "Invalid parent post." });
        return;
      }
      parentPost.replyCount += 1;
      await parentPost.save();
    }

    const post = await ForumPost.create({
      topicId: topic._id,
      parentPostId: parentPostId || null,
      body,
      authorId: req.userId,
      isAnonymous: Boolean(isAnonymous),
    });

    topic.replyCount += 1;
    topic.lastActivityAt = new Date();
    await topic.save();

    res.status(201).json({ message: "Reply added", post: sanitizeAnonymousAuthor(post) });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/forum/posts/:id/flag — Report/Flag Post for Moderator Review
export const flagPost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) { res.status(404).json({ message: "Post not found" }); return; }

    post.flaggedForReview = true;
    await post.save();

    res.json({ message: "Post flagged for moderator review." });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/forum/posts/:id/like — Toggle Like on Post
export const togglePostLike = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) { res.status(404).json({ message: "Post not found" }); return; }

    const userIdString = req.userId!.toString();
    const upvotesStr = post.upvotes.map(id => id.toString());
    const hasLiked = upvotesStr.includes(userIdString);

    if (hasLiked) {
      post.upvotes = post.upvotes.filter(id => id.toString() !== userIdString);
    } else {
      post.upvotes.push(req.userId as any);
    }

    await post.save();
    
    // We populate the author to return the clean post
    await post.populate("authorId", "username avatarUrl");
    
    res.json({ message: hasLiked ? "Post unliked" : "Post liked", post: sanitizeAnonymousAuthor(post) });
  } catch (error: any) {
    next(error);
  }
};

// PUT /api/forum/posts/:id — Edit a post
export const editPost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { body } = req.body;
    if (!body) { res.status(400).json({ message: "Post content body is required." }); return; }

    const post = await ForumPost.findById(req.params.id);
    if (!post) { res.status(404).json({ message: "Post not found" }); return; }
    
    if (post.authorId.toString() !== req.userId!.toString()) {
      res.status(403).json({ message: "You can only edit your own posts." }); return;
    }

    if (post.isDeleted) {
      res.status(400).json({ message: "Cannot edit a deleted post." }); return;
    }

    // Save previous body to edit history
    post.editHistory.push({ body: post.body, editedAt: new Date() });
    post.body = body;

    await post.save();
    await post.populate("authorId", "username avatarUrl");

    res.json({ message: "Post updated successfully", post: sanitizeAnonymousAuthor(post) });
  } catch (error: any) {
    next(error);
  }
};

// DELETE /api/forum/posts/:id — Soft-delete a post
export const deletePost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) { res.status(404).json({ message: "Post not found" }); return; }
    
    if (post.authorId.toString() !== req.userId!.toString()) {
      res.status(403).json({ message: "You can only delete your own posts." }); return;
    }

    if (post.isDeleted) {
      res.status(400).json({ message: "Post is already deleted." }); return;
    }

    post.isDeleted = true;
    post.body = "[deleted]"; // Must not be empty to pass mongoose required validation
    post.editHistory = []; // Clear history for privacy

    await post.save();
    await post.populate("authorId", "username avatarUrl");

    res.json({ message: "Post deleted successfully", post: sanitizeAnonymousAuthor(post) });
  } catch (error: any) {
    next(error);
  }
};
