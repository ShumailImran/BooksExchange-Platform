import { Router } from "express";
import * as forumController from "../controllers/forumController";
import { requireAuth } from "../middlewares/auth";
import { moderateContent } from "../middlewares/moderation";

import { validateObjectIdParam } from "../middlewares/validateObjectId";

const router = Router();

// Validate all :id path parameters as valid MongoDB ObjectIds before handlers execute
router.param("id", validateObjectIdParam("id"));

// GET /api/forum/topics — List Forum Topics
router.get("/topics", forumController.getTopics);

// POST /api/forum/topics — Create New Forum Discussion Topic
router.post("/topics", requireAuth, moderateContent, forumController.createTopic);

// GET /api/forum/topics/:id/posts — Get Posts/Replies for Topic
router.get("/topics/:id/posts", forumController.getTopicPosts);

// POST /api/forum/topics/:id/posts — Reply to Topic with Moderation Guard
router.post("/topics/:id/posts", requireAuth, moderateContent, forumController.replyToTopic);

// POST /api/forum/posts/:id/flag — Report/Flag Post for Moderator Review
router.post("/posts/:id/flag", requireAuth, forumController.flagPost);

// POST /api/forum/posts/:id/like — Toggle Like on Post
router.post("/posts/:id/like", requireAuth, forumController.togglePostLike);

// PUT /api/forum/posts/:id — Edit Post
router.put("/posts/:id", requireAuth, moderateContent, forumController.editPost);

// DELETE /api/forum/posts/:id — Delete Post
router.delete("/posts/:id", requireAuth, forumController.deletePost);

export default router;
