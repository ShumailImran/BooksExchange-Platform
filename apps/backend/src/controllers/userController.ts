import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { Book } from "../models/Book";
import { BookHistory } from "../models/BookHistory";
import { PointTransaction } from "../models/PointTransaction";
import { RefreshToken } from "../models/RefreshToken";
import { AuthRequest } from "../middlewares/auth";
import Stripe from "stripe";
import { ENV } from "../config/env";
import { clearRefreshTokenCookie } from "../config/cookies";
import { cloudinary } from "../config/cloudinary";

function extractCloudinaryPublicId(url: string): string | null {
  if (!url || !url.includes("cloudinary.com")) return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?([^\.]+)/);
  return match ? match[1] : null;
}




// GET /api/users/me — Get Current User Profile with Active Listings & Wishlist
export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select("-passwordHash").populate("wishlist.bookId");
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    const myListings = await Book.find({ ownerId: req.userId }).sort({ createdAt: -1 });

    res.json({ user, myListings });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/users/me/dashboard — Aggregated Dashboard Stats
export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.userId;

    // Book counts
    const totalListings = await Book.countDocuments({ ownerId: userId });
    const activeListings = await Book.countDocuments({ ownerId: userId, status: "Available" });

    // Point transaction aggregates
    const transactions = await PointTransaction.find({ userId }).sort({ createdAt: -1 });

    let totalEarned = 0;
    let totalSpent = 0;

    for (const tx of transactions) {
      if (tx.amount > 0) totalEarned += tx.amount;
      if (tx.amount < 0) totalSpent += Math.abs(tx.amount);
    }

    const booksAcquired = await Book.countDocuments({ ownerId: userId, status: "Exchanged" });

    // Recent transactions (last 8)
    const recentTransactions = transactions.slice(0, 8);

    res.json({
      totalListings,
      activeListings,
      booksAcquired,
      totalEarned,
      totalSpent,
      recentTransactions,
    });
  } catch (error: any) {
    next(error);
  }
};

// PUT /api/users/me — Update Profile
export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { username, bio, avatarUrl } = req.body;
    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    if (username !== undefined && username !== user.username) {
      const existing = await User.findOne({ username });
      if (existing) {
        res.status(400).json({ message: "Username is already taken" });
        return;
      }
      user.username = username;
    }

    if (bio !== undefined) user.bio = bio;
    if (avatarUrl !== undefined) {
      const normalizedAvatar = (typeof avatarUrl === "string" && avatarUrl.trim().length > 0) ? avatarUrl.trim() : undefined;
      // If the avatar is being removed or replaced, clean up previous Cloudinary asset
      if (user.avatarUrl && user.avatarUrl !== normalizedAvatar) {
        const oldPublicId = extractCloudinaryPublicId(user.avatarUrl);
        if (oldPublicId && oldPublicId.startsWith("booksexchange/avatars/")) {
          cloudinary.uploader.destroy(oldPublicId).catch((err) => {
            console.warn("[Cloudinary Cleanup Warning]", err);
          });
        }
      }
      user.avatarUrl = normalizedAvatar;
    }

    await user.save();
    res.json({ message: "Profile updated successfully", user });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/users/me/wishlist — Toggle Book Wishlist
export const toggleWishlist = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { bookId } = req.body;

    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    const existingIdx = user.wishlist.findIndex((item) => item.bookId.toString() === bookId);
    let action = "";

    if (existingIdx >= 0) {
      user.wishlist.splice(existingIdx, 1);
      action = "removed";
    } else {
      user.wishlist.push({ bookId, addedAt: new Date() });
      action = "added";
    }

    await user.save();
    res.json({ message: `Book ${action} wishlist`, wishlist: user.wishlist });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/users/me/transactions — Get Points Transaction History Log
export const getPointTransactions = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const transactions = await PointTransaction.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ transactions });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/users/purchase-points — Buy Points with Money
export const purchasePoints = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY || ENV.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      res.status(503).json({ message: "Stripe is not configured. Set STRIPE_SECRET_KEY in your environment." });
      return;
    }
    const stripe = new Stripe(stripeKey);

    // Zod middleware has already validated & parsed req.body
    const { points, amountUSD } = req.body;
    const pointsToBuy = points;

    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${pointsToBuy} BooksExchange Points`,
              description: "Purchase points for swapping physical books",
            },
            unit_amount: Math.round((amountUSD || pointsToBuy * 0.1) * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${ENV.PRIMARY_CLIENT_ORIGIN}/wallet?payment=success&points=${pointsToBuy}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${ENV.PRIMARY_CLIENT_ORIGIN}/wallet?payment=cancelled`,
      metadata: { userId: user._id.toString(), pointsToBuy: pointsToBuy.toString() },
    });

    res.json({ checkoutUrl: session.url });
  } catch (error: any) {
    next(error);
  }
};

// DELETE /api/users/me — Account Deletion Flow (Preserves Book History by Anonymizing PII)
export const deleteAccount = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    // Check for pending exchanges on user's books (PRD §5.1 edge case)
    const pendingBooks = await Book.find({ ownerId: req.userId, status: "Requested" });
    if (pendingBooks.length > 0) {
      res.status(400).json({
        message: "Account deletion blocked: You have books involved in pending exchange requests. Please resolve or cancel them first.",
      });
      return;
    }

    // Anonymize user attribution in all BookHistory timelines (PRD §5.6 & Security Checklist §6)
    await BookHistory.updateMany(
      { "timeline.readerId": req.userId },
      {
        $set: {
          "timeline.$[elem].readerName": "A past reader",
          "timeline.$[elem].readerAvatarUrl": undefined,
        },
      },
      { arrayFilters: [{ "elem.readerId": req.userId }] }
    );

    // Revoke all refresh tokens
    await RefreshToken.deleteMany({ userId: req.userId });

    // Delete user profile
    await User.findByIdAndDelete(req.userId);

    clearRefreshTokenCookie(res);
    res.json({ message: "Account deleted successfully. Reading history notes have been anonymized." });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/users/public/:userId — Get Public User Profile
export const getPublicProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).select("username avatarUrl bio createdAt pointsBalance location isBanned");
    if (!user) { res.status(404).json({ message: "User not found" }); return; }
    if (user.isBanned) { res.status(404).json({ message: "This account has been suspended." }); return; }

    const activeListings = await Book.find({ ownerId: userId, status: "Available" }).sort({ createdAt: -1 });

    res.json({ user, activeListings });
  } catch (error: any) {
    next(error);
  }
};

// PUT /api/users/me/security — Change Password
export const updateSecurity = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      res.status(400).json({ message: "Incorrect current password" });
      return;
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (error: any) {
    next(error);
  }
};

// PUT /api/users/me/preferences — Update notification preferences
export const updatePreferences = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { notifyOnExchange, notifyOnMessage } = req.body;
    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    if (user.preferences) {
      if (typeof notifyOnExchange === "boolean") user.preferences.notifyOnExchange = notifyOnExchange;
      if (typeof notifyOnMessage === "boolean") user.preferences.notifyOnMessage = notifyOnMessage;
    } else {
      user.preferences = {
        notifyOnExchange: typeof notifyOnExchange === "boolean" ? notifyOnExchange : true,
        notifyOnMessage: typeof notifyOnMessage === "boolean" ? notifyOnMessage : true,
      };
    }

    await user.save();
    res.json({ message: "Preferences updated successfully", preferences: user.preferences });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/users/me/blocks/:userId — Block a User
export const blockUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId: targetUserId } = req.params;
    if (!mongoose.isValidObjectId(targetUserId)) {
      res.status(400).json({ message: "Invalid user ID" });
      return;
    }

    if (req.userId === targetUserId) {
      res.status(400).json({ message: "You cannot block yourself" });
      return;
    }

    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) { res.status(404).json({ message: "Target user not found" }); return; }

    if (!user.blockedUsers) user.blockedUsers = [];
    if (!user.blockedUsers.some(id => id.toString() === targetUser._id.toString())) {
      user.blockedUsers.push(targetUser._id as any);
      await user.save();
    }

    res.json({ message: "User blocked successfully", blockedUsers: user.blockedUsers || [] });
  } catch (error: any) {
    next(error);
  }
};

// DELETE /api/users/me/blocks/:userId — Unblock a User
export const unblockUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId: targetUserId } = req.params;
    if (!mongoose.isValidObjectId(targetUserId)) {
      res.status(400).json({ message: "Invalid user ID" });
      return;
    }
    
    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    if (user.blockedUsers && user.blockedUsers.length > 0) {
      user.blockedUsers = user.blockedUsers.filter(id => id.toString() !== targetUserId);
      await user.save();
    }

    res.json({ message: "User unblocked successfully", blockedUsers: user.blockedUsers || [] });
  } catch (error: any) {
    next(error);
  }
};
