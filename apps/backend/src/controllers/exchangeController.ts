import { Response, NextFunction } from "express";
import { nanoid } from "nanoid";
import { Exchange } from "../models/Exchange";
import { Book } from "../models/Book";
import { User } from "../models/User";
import { BookHistory } from "../models/BookHistory";
import { PointTransaction } from "../models/PointTransaction";
import { Notification } from "../models/Notification";
import { AuthRequest } from "../middlewares/auth";

// GET /api/exchanges
export const getExchanges = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const exchanges = await Exchange.find({
      $or: [{ buyerId: req.userId }, { sellerId: req.userId }],
    })
      .populate("bookId", "title author images condition status pointValue")
      .populate("buyerId", "username avatarUrl")
      .populate("sellerId", "username avatarUrl")
      .populate("stallId")
      .sort({ updatedAt: -1 });

    res.json({ exchanges });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exchanges/:id/accept
export const acceptExchange = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const exchange = await Exchange.findOneAndUpdate(
      { _id: req.params.id, sellerId: req.userId, status: "Pending" },
      { $set: { status: "Accepted" } },
      { new: true }
    );
    if (!exchange) {
      res.status(400).json({ message: "Exchange not found, unauthorized, or not in pending status." });
      return;
    }

    const book = await Book.findById(exchange.bookId);
    if (book) {
      await Book.updateOne({ _id: book._id }, { $set: { status: "In-Transit" } });
    }

    res.json({ message: "Exchange accepted.", exchange });

    void Notification.create({
      userId: exchange.buyerId,
      title: "Exchange Request Accepted!",
      message: `Your request for the book has been accepted. The seller will drop it off at a stall soon.`,
      type: "exchange",
      link: "/exchanges",
    }).catch((notifErr) => console.error("[acceptExchange] Buyer notification failed:", notifErr));
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exchanges/:id/decline
export const declineExchange = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const exchange = await Exchange.findOneAndUpdate(
      { _id: req.params.id, sellerId: req.userId, status: "Pending" },
      { $set: { status: "Declined" } },
      { new: true }
    );
    if (!exchange) {
      res.status(400).json({ message: "Exchange not found, unauthorized, or not in pending status." });
      return;
    }

    // Refund points to buyer atomically
    const buyer = await User.findOneAndUpdate(
      { _id: exchange.buyerId },
      { $inc: { pointsBalance: exchange.pointsHeld } },
      { new: true }
    );
    if (buyer) {
      await PointTransaction.create({
        userId: buyer._id,
        amount: exchange.pointsHeld,
        reason: "exchange_refunded",
        referenceId: exchange._id.toString(),
        balanceAfter: buyer.pointsBalance,
      });
    }

    const book = await Book.findById(exchange.bookId);
    if (book) {
      await Book.updateOne({ _id: book._id }, { $set: { status: "Available" } });
    }

    res.json({ message: "Exchange declined and points refunded.", exchange });

    void Notification.create({
      userId: exchange.buyerId,
      title: "Exchange Request Declined",
      message: `The seller declined your request. Your ${exchange.pointsHeld} points have been refunded.`,
      type: "exchange",
      link: "/exchanges",
    }).catch((notifErr) => console.error("[declineExchange] Buyer notification failed:", notifErr));
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exchanges/:id/dropoff
export const dropOffExchange = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const exchange = await Exchange.findOneAndUpdate(
      { _id: req.params.id, sellerId: req.userId, status: "Accepted" },
      { $set: { status: "Dropped_Off" } },
      { new: true }
    );
    if (!exchange) {
      res.status(400).json({ message: "Exchange not found, unauthorized, or not in accepted status." });
      return;
    }

    res.json({ message: "Book marked as dropped off.", exchange });

    void Notification.create({
      userId: exchange.buyerId,
      title: "Book Ready for Pickup!",
      message: `The seller has dropped off the book. You can now pick it up.`,
      type: "exchange",
      link: "/exchanges",
    }).catch((notifErr) => console.error("[dropOffExchange] Buyer notification failed:", notifErr));
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exchanges/:id/pickup
export const pickupExchange = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const exchange = await Exchange.findOneAndUpdate(
      { _id: req.params.id, buyerId: req.userId, status: "Dropped_Off" },
      { $set: { status: "Completed" } },
      { new: true }
    );
    if (!exchange) {
      res.status(400).json({ message: "Exchange not found, unauthorized, or not in dropped-off status." });
      return;
    }

    const book = await Book.findById(exchange.bookId);
    if (book) {
      await Book.updateOne(
        { _id: book._id },
        { $set: { ownerId: exchange.buyerId, status: "Exchanged" } }
      );
    }

    // Release points to seller atomically
    const seller = await User.findOneAndUpdate(
      { _id: exchange.sellerId },
      { $inc: { pointsBalance: exchange.pointsHeld } },
      { new: true }
    );
    if (seller) {
      await PointTransaction.create({
        userId: seller._id,
        amount: exchange.pointsHeld,
        reason: "exchange_earned",
        referenceId: exchange._id.toString(),
        balanceAfter: seller.pointsBalance,
      });
    }

    const buyer = await User.findById(exchange.buyerId);

    // Update permanent book history with atomic $push
    if (book && buyer) {
      BookHistory.updateOne(
        { digitalIdentityToken: book.digitalIdentityToken },
        {
          $push: {
            timeline: {
              nodeId: nanoid(8),
              readerName: buyer.username,
              readerAvatarUrl: buyer.avatarUrl,
              city: "Global",
              country: "Global",
              durationWeeks: 0,
              notes: `Acquired via point swap from @${seller?.username || "Previous Owner"}`,
              timestamp: new Date(),
            },
          },
          $inc: { totalReaders: 1 },
        }
      ).catch((err) => console.error("[pickupExchange] History update failed:", err));
    }

    res.json({ message: "Exchange completed successfully. Points transferred to seller.", exchange });

    void Notification.create({
      userId: exchange.sellerId,
      title: "Exchange Completed",
      message: `The buyer picked up the book! ${exchange.pointsHeld} points have been added to your wallet.`,
      type: "points",
      link: "/wallet",
    }).catch((notifErr) => console.error("[pickupExchange] Seller notification failed:", notifErr));
  } catch (error: any) {
    next(error);
  }
};
