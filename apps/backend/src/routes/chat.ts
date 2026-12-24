import { Router } from "express";
import * as chatController from "../controllers/chatController";
import { requireAuth } from "../middlewares/auth";

import { validateObjectIdParam } from "../middlewares/validateObjectId";

const router = Router();

// Validate all :id path parameters as valid MongoDB ObjectIds before handlers execute
router.param("id", validateObjectIdParam("id"));

// GET /api/chat/conversations — Get User's Active Conversations
router.get("/conversations", requireAuth, chatController.getConversations);

// POST /api/chat/conversations — Start or Get Existing DM
router.post("/conversations", requireAuth, chatController.startConversation);

// GET /api/chat/conversations/:id/messages — Get Messages
router.get("/conversations/:id/messages", requireAuth, chatController.getMessages);

// POST /api/chat/conversations/:id/messages — Send Message
router.post("/conversations/:id/messages", requireAuth, chatController.sendMessage);

export default router;
