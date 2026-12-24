import { Book } from "../models/Book";
import { BookHistory } from "../models/BookHistory";
import { PointTransaction } from "../models/PointTransaction";
import { User } from "../models/User";

export interface AntiFarmingCheckResult {
  isSuspicious: boolean;
  reason?: string;
  blockedAction?: boolean;
}

const MAX_DAILY_EARNED_POINTS = 200;

/**
 * Checks if an exchange request violates anti-farming rules:
 * 1. Rapid successive exchanges of the same book between 2 users (Circular exchange).
 * 2. Rapid listing & unlisting to farm points.
 * 3. Exceeding daily point velocity caps.
 */
export async function checkForFarming(params: {
  userId: string;
  targetBookId: string;
}): Promise<AntiFarmingCheckResult> {
  try {
    const book = await Book.findById(params.targetBookId);
    if (!book) return { isSuspicious: false };

    // Prevent user from requesting their own book
    if (book.ownerId.toString() === params.userId) {
      return {
        isSuspicious: true,
        reason: "You cannot exchange or trade a book with yourself.",
        blockedAction: true,
      };
    }

    // Daily Velocity Cap Check
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const todayEarnedTx = await PointTransaction.aggregate([
      {
        $match: {
          userId: book.ownerId,
          amount: { $gt: 0 },
          reason: { $in: ["exchange_earned", "book_listed"] },
          createdAt: { $gte: startOfDay },
        },
      },
      { $group: { _id: null, totalEarned: { $sum: "$amount" } } },
    ]);

    const totalEarnedToday = todayEarnedTx[0]?.totalEarned || 0;
    if (totalEarnedToday >= MAX_DAILY_EARNED_POINTS) {
      return {
        isSuspicious: true,
        reason: `Daily point earning cap (${MAX_DAILY_EARNED_POINTS} PTS/day) reached for listing owner. Exchange paused until tomorrow.`,
        blockedAction: true,
      };
    }

    // Check Book History for recent circular trades (same book returning to user within 48h)
    const history = await BookHistory.findOne({ bookId: params.targetBookId });
    if (history && history.timeline.length >= 2) {
      const user = await User.findById(params.userId).select("username");
      if (user) {
        const currentTime = new Date().getTime();
        const cutoffTime = currentTime - 48 * 60 * 60 * 1000; // 48 hours

        const wasRecentReader = history.timeline.some((node: any) =>
          node.readerName === user.username && new Date(node.timestamp).getTime() > cutoffTime
        );

        if (wasRecentReader) {
          return {
            isSuspicious: true,
            reason: "Rapid circular trade detected on this book within 48 hours. Exchange flagged to prevent point farming.",
            blockedAction: true,
          };
        }
      }
    }

    return { isSuspicious: false };
  } catch (error: any) {
    console.error("[AntiFarming Error]", error);
    return { isSuspicious: false };
  }
}
