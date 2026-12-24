import { Response, NextFunction } from "express";
import mongoose from "mongoose";
import { Conversation } from "../models/Conversation";
import { ChatMessage } from "../models/ChatMessage";
import { Notification } from "../models/Notification";
import { User } from "../models/User";
import { AuthRequest } from "../middlewares/auth";
import { io } from "../server";

// GET /api/chat/conversations — Get User's Active Conversations
export const getConversations = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const conversations = await Conversation.find({ participants: req.userId })
      .populate("participants", "username avatarUrl")
      .populate("bookId", "title images")
      .sort({ updatedAt: -1 });

    res.json({ conversations });
  } catch (error) {
    next(error);
  }
};

// POST /api/chat/conversations — Start or Get Existing DM
export const startConversation = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { recipientId, bookId } = req.body;
    if (!recipientId) { res.status(400).json({ message: "recipientId is required." }); return; }

    if (!mongoose.isValidObjectId(recipientId)) {
      res.status(400).json({ message: "Invalid recipient ID." });
      return;
    }

    if (recipientId === req.userId) {
      res.status(400).json({ message: "Cannot start a conversation with yourself." });
      return;
    }

    const sender = await User.findById(req.userId);
    const recipient = await User.findById(recipientId);

    if (!recipient) {
      res.status(404).json({ message: "Recipient user not found." });
      return;
    }

    if (
      sender?.blockedUsers?.some(id => id.toString() === recipientId) ||
      recipient?.blockedUsers?.some(id => id.toString() === req.userId)
    ) {
      res.status(403).json({ message: "Cannot start a conversation with this user." });
      return;
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.userId, recipientId], $size: 2 },
      isGroup: false,
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.userId, recipientId],
        isGroup: false,
        bookId: bookId || undefined,
      });
    }

    await conversation.populate("participants", "username avatarUrl");
    if (conversation.bookId) {
      await conversation.populate("bookId", "title images");
    }

    res.status(201).json({ conversation });
  } catch (error) {
    next(error);
  }
};

// GET /api/chat/conversations/:id/messages — Get Messages
export const getMessages = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: "Invalid conversation ID." });
      return;
    }

    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      res.status(404).json({ message: "Conversation not found" });
      return;
    }
    
    // Security check: Must be a participant
    if (!conversation.participants.some(p => p.toString() === req.userId)) {
      res.status(403).json({ message: "Forbidden: You are not a participant in this conversation" });
      return;
    }

    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 100));
    const skip = (page - 1) * limit;

    const messages = await ChatMessage.find({ conversationId: req.params.id })
      .populate("senderId", "username avatarUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Reverse to return chronological order for the UI
    res.json({ messages: messages.reverse() });
  } catch (error) {
    next(error);
  }
};

// POST /api/chat/conversations/:id/messages — Send Message
export const sendMessage = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: "Invalid conversation ID." });
      return;
    }

    const { attachmentUrl } = req.body;
    const text = req.body.text?.trim();
    if (!text) { res.status(400).json({ message: "Message text is required." }); return; }

    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      res.status(404).json({ message: "Conversation not found" });
      return;
    }

    // Security check: Must be a participant
    if (!conversation.participants.some(p => p.toString() === req.userId)) {
      res.status(403).json({ message: "Forbidden: You are not a participant in this conversation" });
      return;
    }

    // Block check
    const sender = await User.findById(req.userId);
    const recipientsIds = conversation.participants.filter(p => p.toString() !== req.userId);
    const recipientUsers = await User.find({ _id: { $in: recipientsIds } });

    for (const recipient of recipientUsers) {
      if (
        sender?.blockedUsers?.some(id => id.toString() === recipient._id.toString()) ||
        recipient.blockedUsers?.some(id => id.toString() === req.userId)
      ) {
        res.status(403).json({ message: "Cannot send messages to this user." });
        return;
      }
    }

    const message = await ChatMessage.create({
      conversationId: req.params.id,
      senderId: req.userId,
      text,
      attachmentUrl,
      status: "sent",
    });

    // Populate sender details directly on the document
    await message.populate("senderId", "username avatarUrl");

    conversation.lastMessage = { text, senderId: req.userId, sentAt: new Date() };
    conversation.updatedAt = new Date();
    await conversation.save();

    // Send notification to other participants honoring notification preferences
    for (const recipientUser of recipientUsers) {
      if (recipientUser.preferences?.notifyOnMessage === false) {
        continue;
      }

      const recipientId = recipientUser._id;
      const linkStr = `/chat/${conversation._id}`;
      const messagePreview = text.substring(0, 50) + (text.length > 50 ? "..." : "");
      
      const existingNotification = await Notification.findOne({
        userId: recipientId,
        type: "chat",
        link: linkStr,
        isRead: false,
      });

      if (existingNotification) {
        existingNotification.message = messagePreview;
        existingNotification.createdAt = new Date() as any;
        await existingNotification.save();
      } else {
        await Notification.create({
          userId: recipientId,
          type: "chat",
          title: "New Message",
          message: messagePreview,
          link: linkStr,
          isRead: false,
        });
      }
    }

    // Broadcast via Socket.io
    io.to(req.params.id).emit("new_message", message);

    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
};
