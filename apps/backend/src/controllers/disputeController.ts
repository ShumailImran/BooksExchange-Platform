import { Response, NextFunction } from "express";
import mongoose from "mongoose";
import { Dispute } from "../models/Dispute";
import { Book } from "../models/Book";
import { AuthRequest } from "../middlewares/auth";

// GET /api/disputes — List Disputes for User
export const getDisputes = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const disputes = await Dispute.find({
      $or: [{ initiatorId: req.userId }, { accusedId: req.userId }],
    })
      .populate("bookId", "title condition pointValue images")
      .populate("initiatorId", "username email avatarUrl")
      .populate("accusedId", "username email avatarUrl")
      .sort({ createdAt: -1 });

    res.json({ disputes });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/disputes/:id — Get Dispute by ID
export const getDisputeById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ message: "Invalid dispute ID." });
      return;
    }

    const dispute = await Dispute.findById(id)
      .populate("bookId", "title condition pointValue images")
      .populate("initiatorId", "username email avatarUrl")
      .populate("accusedId", "username email avatarUrl")
      .populate("moderatorId", "username email");

    if (!dispute) {
      res.status(404).json({ message: "Dispute not found" });
      return;
    }

    const initiatorIdStr = (dispute.initiatorId as any)?._id?.toString() || dispute.initiatorId?.toString();
    const accusedIdStr = (dispute.accusedId as any)?._id?.toString() || dispute.accusedId?.toString();
    const isParty = initiatorIdStr === req.userId || accusedIdStr === req.userId;
    const isStaff = req.userRole === "admin" || req.userRole === "moderator";

    if (!isParty && !isStaff) {
      res.status(403).json({ message: "Not authorized to view this dispute" });
      return;
    }

    res.json({ dispute });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/disputes/admin — List All Disputes for Admin
export const getAdminDisputes = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.query;
    const query: any = {};
    if (status && status !== "all") {
      query.status = status;
    }

    const disputes = await Dispute.find(query)
      .populate("bookId", "title condition pointValue images")
      .populate("initiatorId", "username email avatarUrl")
      .populate("accusedId", "username email avatarUrl")
      .populate("moderatorId", "username email")
      .sort({ createdAt: -1 });

    res.json({ disputes });
  } catch (error: any) {
    next(error);
  }
};

// Export unified dispute adjudication handler
export { resolveAdminDispute as resolveDispute } from "./adminController";

// POST /api/disputes — Open a Dispute for Condition Mismatch or Non-Delivery
export const createDispute = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { bookId, transactionId, accusedId, reason, description, evidence } = req.body;

    if (!bookId || !accusedId || !reason || !description) {
      res.status(400).json({ message: "bookId, accusedId, reason, and description are required." });
      return;
    }

    if (!mongoose.isValidObjectId(bookId) || !mongoose.isValidObjectId(accusedId)) {
      res.status(400).json({ message: "Invalid bookId or accusedId." });
      return;
    }

    if (accusedId.toString() === req.userId?.toString()) {
      res.status(400).json({ message: "You cannot open a dispute against yourself." });
      return;
    }

    const book = await Book.findById(bookId);
    if (!book) { res.status(404).json({ message: "Book not found" }); return; }

    const aiAssessmentNotes = `Automated Dispute Intake: User flagged book '${book.title}' for '${reason}'. Condition on listing: '${book.condition}'. Moderator review pending.`;

    const dispute = await Dispute.create({
      bookId,
      transactionId: transactionId || `TX-${Date.now()}`,
      initiatorId: req.userId,
      accusedId,
      reason,
      description,
      evidence: evidence || [],
      status: "open",
      aiAssessmentNotes,
    });

    res.status(201).json({ message: "Dispute opened successfully. Moderation team will review within 24 hours.", dispute });
  } catch (error: any) {
    next(error);
  }
};
