import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth";
import { User } from "../models/User";
import { Dispute } from "../models/Dispute";
import { ExchangePoint } from "../models/ExchangePoint";
import { ForumTopic } from "../models/ForumTopic";
import { ForumPost } from "../models/ForumPost";
import { Exchange } from "../models/Exchange";
import { PointTransaction } from "../models/PointTransaction";
import { Notification } from "../models/Notification";
import { Book } from "../models/Book";

// GET /api/admin/overview — Aggregated metrics & operational review queues
export const getAdminOverview = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

    // Parallelize all independent queries in a single Promise.all,
    // merging redundant counts into single aggregation pipelines
    const [
      userStats,
      disputeStats,
      flaggedTopicsCount,
      flaggedPostsCount,
      pendingStallsCount,
      flaggedTopics,
      flaggedPosts,
      openDisputes,
      pendingStalls,
      recentExchanges,
    ] = await Promise.all([
      // 1. Consolidated User metrics (total and new this week)
      User.aggregate<{ totalUsers: number; newUsersThisWeek: number }>([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            newUsersThisWeek: {
              $sum: { $cond: [{ $gte: ["$createdAt", oneWeekAgo] }, 1, 0] },
            },
          },
        },
      ]),

      // 2. Consolidated Dispute metrics (open/under_review and overdue)
      Dispute.aggregate<{ openDisputesCount: number; overdueDisputesCount: number }>([
        { $match: { status: { $in: ["open", "under_review"] } } },
        {
          $group: {
            _id: null,
            openDisputesCount: { $sum: 1 },
            overdueDisputesCount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$status", "open"] },
                      { $lte: ["$createdAt", threeDaysAgo] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),

      // 3. Moderation topic count
      ForumTopic.countDocuments({ flaggedForReview: true }),

      // 4. Moderation post count
      ForumPost.countDocuments({ flaggedForReview: true, isDeleted: false }),

      // 5. Pending stalls count
      ExchangePoint.countDocuments({ status: "pending" }),

      // 6. Moderation flagged topics queue
      ForumTopic.find({ flaggedForReview: true })
        .populate("authorId", "username email avatarUrl")
        .sort({ updatedAt: -1 })
        .limit(5),

      // 7. Moderation flagged posts queue
      ForumPost.find({ flaggedForReview: true, isDeleted: false })
        .populate("authorId", "username email avatarUrl")
        .populate("topicId", "title category")
        .sort({ updatedAt: -1 })
        .limit(5),

      // 8. Open disputes queue
      Dispute.find({ status: { $in: ["open", "under_review"] } })
        .populate("bookId", "title condition pointValue images")
        .populate("initiatorId", "username email")
        .populate("accusedId", "username email")
        .sort({ createdAt: -1 })
        .limit(5),

      // 9. Pending stalls queue
      ExchangePoint.find({ status: "pending" })
        .populate("creatorId", "username email")
        .sort({ createdAt: -1 })
        .limit(5),

      // 10. Recent exchanges for farming detection
      Exchange.find({
        status: { $in: ["Completed", "Accepted", "Pending"] },
        createdAt: { $gte: threeDaysAgo },
      })
        .populate("buyerId", "username")
        .populate("sellerId", "username")
        .limit(50),
    ]);

    const totalUsers = userStats[0]?.totalUsers || 0;
    const newUsersThisWeek = userStats[0]?.newUsersThisWeek || 0;
    const openDisputesCount = disputeStats[0]?.openDisputesCount || 0;
    const overdueDisputesCount = disputeStats[0]?.overdueDisputesCount || 0;
    const flaggedContentCount = flaggedTopicsCount + flaggedPostsCount;

    // Format moderation queue
    const moderationQueue = [
      ...flaggedTopics.map((t) => ({
        id: `FRM-${String(t._id).slice(-4).toUpperCase()}`,
        _id: t._id,
        type: "topic" as const,
        title: t.title,
        category: t.category,
        author: (t.authorId as any)?.username || "Anonymous",
        reason: "Topic flagged for administrative review",
        reportedBy: "Auto-flagged",
        status: "Pending",
        createdAt: t.createdAt,
      })),
      ...flaggedPosts.map((p) => ({
        id: `PST-${String(p._id).slice(-4).toUpperCase()}`,
        _id: p._id,
        type: "post" as const,
        title: (p.topicId as any)?.title || "Forum Comment",
        category: (p.topicId as any)?.category || "Discussion",
        bodySnippet: p.body.slice(0, 100),
        author: (p.authorId as any)?.username || "Anonymous",
        reason: "Comment contains flagged keywords or user report",
        reportedBy: "User-reported",
        status: "Pending",
        createdAt: p.createdAt,
      })),
    ].slice(0, 5);

    // Format disputes queue
    const disputesQueue = openDisputes.map((d) => {
      const isOverdue = new Date(d.createdAt).getTime() <= threeDaysAgo.getTime();
      return {
        id: `EX-${String(d._id).slice(-5).toUpperCase()}`,
        _id: d._id,
        bookTitle: (d.bookId as any)?.title || "Unknown Book",
        reason: d.reason.replace(/_/g, " "),
        description: d.description,
        initiator: (d.initiatorId as any)?.username || "Unknown Reader",
        accused: (d.accusedId as any)?.username || "Unknown Counterpart",
        status: isOverdue ? "Overdue" : "In review",
        createdAt: d.createdAt,
      };
    });

    // Format stalls queue
    const stallsQueue = pendingStalls.map((s) => ({
      id: `ST-${String(s._id).slice(-4).toUpperCase()}`,
      _id: s._id,
      name: s.name,
      address: s.address,
      city: s.city,
      submittedBy: (s.creatorId as any)?.username || "Community Member",
      status: "Pending",
      createdAt: s.createdAt,
    }));

    const pairCounts = new Map<string, { count: number; points: number; u1: string; u2: string }>();
    for (const ex of recentExchanges) {
      const bId = String((ex.buyerId as any)?._id || ex.buyerId);
      const sId = String((ex.sellerId as any)?._id || ex.sellerId);
      const pairKey = [bId, sId].sort().join("<->");
      const existing = pairCounts.get(pairKey) || {
        count: 0,
        points: 0,
        u1: (ex.buyerId as any)?.username || "User",
        u2: (ex.sellerId as any)?.username || "User",
      };
      existing.count += 1;
      existing.points += ex.pointsHeld || 0;
      pairCounts.set(pairKey, existing);
    }

    const farmingAlerts = Array.from(pairCounts.entries())
      .filter(([_, v]) => v.count >= 2)
      .map(([key, v], idx) => ({
        id: `FRM-${idx + 101}`,
        accounts: `${v.u1} ⇄ ${v.u2}`,
        pattern: `${v.count} exchanges within 72 hours`,
        pointsAtRisk: `${v.points} pts`,
        status: "Flagged",
      }))
      .slice(0, 3);

    res.json({
      stats: {
        totalUsers,
        newUsersThisWeek,
        flaggedContentCount,
        openDisputesCount,
        overdueDisputesCount,
        pendingStallsCount,
      },
      queues: {
        moderation: moderationQueue,
        disputes: disputesQueue,
        stalls: stallsQueue,
        farming: farmingAlerts,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/admin/users — List platform users with filter & search
export const getAdminUsers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, role, isBanned, page = "1", limit = "20" } = req.query;
    const query: any = {};

    if (search) {
      query.$or = [
        { username: { $regex: search as string, $options: "i" } },
        { email: { $regex: search as string, $options: "i" } },
      ];
    }
    if (role && role !== "all") {
      query.role = role;
    }
    if (isBanned !== undefined && isBanned !== "all") {
      query.isBanned = isBanned === "true";
    }

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).select("-passwordHash").sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(query),
    ]);

    res.json({
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    next(error);
  }
};

// PATCH /api/admin/users/:id/ban — Toggle user ban status
export const toggleUserBan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    if (user.role === "admin") {
      res.status(400).json({ message: "Cannot ban an administrator account." });
      return;
    }

    user.isBanned = !user.isBanned;
    await user.save();

    res.json({
      message: `User ${user.username} is now ${user.isBanned ? "banned" : "unbanned"}.`,
      isBanned: user.isBanned,
    });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/admin/moderation — Get all flagged topics and posts
export const getAdminModeration = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [topics, posts] = await Promise.all([
      ForumTopic.find({ flaggedForReview: true })
        .populate("authorId", "username email avatarUrl")
        .sort({ updatedAt: -1 }),
      ForumPost.find({ flaggedForReview: true, isDeleted: false })
        .populate("authorId", "username email avatarUrl")
        .populate("topicId", "title category")
        .sort({ updatedAt: -1 }),
    ]);

    res.json({ topics, posts });
  } catch (error: any) {
    next(error);
  }
};

// PATCH /api/admin/moderation/:type/:id — Approve or remove flagged content
export const resolveModerationItem = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { type, id } = req.params;
    const { action } = req.body; // 'approve' | 'remove'

    if (type === "topic") {
      const topic = await ForumTopic.findById(id);
      if (!topic) {
        res.status(404).json({ message: "Forum topic not found" });
        return;
      }

      if (action === "approve") {
        topic.flaggedForReview = false;
        await topic.save();
        res.json({ message: "Topic approved and flag cleared.", topic });
      } else {
        await ForumTopic.findByIdAndDelete(id);
        res.json({ message: "Topic removed permanently from forum." });
      }
    } else if (type === "post") {
      const post = await ForumPost.findById(id);
      if (!post) {
        res.status(404).json({ message: "Forum post not found" });
        return;
      }

      if (action === "approve") {
        post.flaggedForReview = false;
        await post.save();
        res.json({ message: "Post approved and flag cleared.", post });
      } else {
        post.isDeleted = true;
        post.flaggedForReview = false;
        await post.save();
        res.json({ message: "Post removed from discussion." });
      }
    } else {
      res.status(400).json({ message: "Invalid moderation item type" });
    }
  } catch (error: any) {
    next(error);
  }
};

// PATCH /api/admin/disputes/:id/resolve — Admin adjudicates an open dispute with point adjustments
export const resolveAdminDispute = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, resolution } = req.body;

    if (!status || !["resolved_in_favor_of_initiator", "resolved_in_favor_of_accused", "dismissed"].includes(status)) {
      res.status(400).json({ message: "Invalid dispute resolution status." });
      return;
    }

    const dispute = await Dispute.findById(id).populate("bookId").populate("initiatorId").populate("accusedId");
    if (!dispute) {
      res.status(404).json({ message: "Dispute record not found." });
      return;
    }

    const book = dispute.bookId as any;
    const initiator = dispute.initiatorId as any;
    const accused = dispute.accusedId as any;
    const points = book?.pointValue || 20;

    if (status === "resolved_in_favor_of_initiator" && initiator) {
      // Refund frozen/held points to initiator
      await User.findByIdAndUpdate(initiator._id, { $inc: { pointsBalance: points } });
      const updatedUser = await User.findById(initiator._id);

      await PointTransaction.create({
        userId: initiator._id,
        amount: points,
        reason: "dispute_refund",
        referenceId: String(dispute._id),
        balanceAfter: updatedUser?.pointsBalance || 0,
      });

      await Notification.create({
        userId: initiator._id,
        title: "Dispute Resolved in Your Favor",
        message: `Admin resolved dispute for '${book?.title || "Book"}'. ${points} points have been refunded to your balance.`,
        type: "points",
        link: "/wallet",
      });

      if (accused) {
        await Notification.create({
          userId: accused._id,
          title: "Dispute Finding Notice",
          message: `Dispute for '${book?.title || "Book"}' was adjudicated in favor of the counterpart: ${resolution}`,
          type: "system",
          link: "/disputes",
        });
      }
    } else if (status === "resolved_in_favor_of_accused" && accused) {
      await Notification.create({
        userId: accused._id,
        title: "Dispute Resolved in Your Favor",
        message: `Admin ruled in your favor for '${book?.title || "Book"}'. Transaction cleared.`,
        type: "system",
        link: "/disputes",
      });

      if (initiator) {
        await Notification.create({
          userId: initiator._id,
          title: "Dispute Ruling",
          message: `Dispute for '${book?.title || "Book"}' was ruled in favor of counterpart: ${resolution}`,
          type: "system",
          link: "/disputes",
        });
      }
    } else {
      // Dismissed
      if (initiator) {
        await Notification.create({
          userId: initiator._id,
          title: "Dispute Dismissed",
          message: `Your dispute for '${book?.title || "Book"}' was dismissed: ${resolution}`,
          type: "system",
          link: "/disputes",
        });
      }
    }

    dispute.status = status;
    dispute.resolution = resolution || `Adjudicated as ${status}`;
    dispute.moderatorId = req.userId as any;
    dispute.resolvedAt = new Date();
    await dispute.save();

    res.json({ message: "Dispute adjudicated successfully.", dispute });
  } catch (error: any) {
    next(error);
  }
};

// PATCH /api/admin/stalls/:id/status — Admin approves or rejects a community stall
export const updateAdminStallStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      res.status(400).json({ message: "Status must be 'approved' or 'rejected'." });
      return;
    }

    const stall = await ExchangePoint.findById(id);
    if (!stall) {
      res.status(404).json({ message: "Exchange stall not found." });
      return;
    }

    stall.status = status;
    if (status === "approved") {
      stall.isVerified = true;
      stall.isActive = true;
    } else {
      stall.isActive = false;
    }

    await stall.save();

    // Notify the stall submitter
    if (stall.creatorId) {
      await Notification.create({
        userId: stall.creatorId,
        title: status === "approved" ? "Stall Approved & Live on Map!" : "Stall Submission Not Approved",
        message:
          status === "approved"
            ? `Your exchange stall '${stall.name}' has been verified by administrators and is now visible on the public map.`
            : `Your exchange stall '${stall.name}' was not approved: ${reason || "Does not meet physical community hub criteria."}`,
        type: "system",
        link: `/stalls`,
      });
    }

    res.json({ message: `Stall '${stall.name}' is now ${status}.`, stall });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/admin/farming/action — Admin acts on an identified farming alert
export const handleAdminFarmingAlert = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { action, user1Username, user2Username, pointsDeduction = 0 } = req.body;

    if (!["freeze", "revert_points", "dismiss"].includes(action)) {
      res.status(400).json({ message: "Invalid action. Must be 'freeze', 'revert_points', or 'dismiss'." });
      return;
    }

    if (action === "dismiss") {
      res.json({ message: `Farming alert for ${user1Username || "User 1"} & ${user2Username || "User 2"} dismissed.` });
      return;
    }

    const users = await User.find({
      username: { $in: [user1Username, user2Username].filter(Boolean) },
    });

    if (action === "freeze") {
      for (const u of users) {
        if (u.role !== "admin") {
          u.isBanned = true;
          await u.save();
          await Notification.create({
            userId: u._id,
            title: "Account Suspended for Suspicious Activity",
            message: "Your account has been suspended pending review due to abnormal reciprocal transaction patterns.",
            type: "system",
          });
        }
      }
      res.json({ message: `Accounts for ${users.map((u) => u.username).join(" & ")} have been frozen.` });
      return;
    }

    if (action === "revert_points") {
      const pts = Number(pointsDeduction) || 50;
      for (const u of users) {
        if (u.role !== "admin") {
          u.pointsBalance = Math.max(0, u.pointsBalance - pts);
          await u.save();
          await PointTransaction.create({
            userId: u._id,
            amount: -pts,
            reason: "exchange_spent",
            referenceId: "ADMIN_FARMING_PENALTY",
            balanceAfter: u.pointsBalance,
          });
          await Notification.create({
            userId: u._id,
            title: "Points Adjustment Notice",
            message: `Administrative adjustment: ${pts} points reversed due to unverified reciprocal exchange activity.`,
            type: "points",
            link: "/wallet",
          });
        }
      }
      res.json({ message: `Reverted ${pts} points from ${users.map((u) => u.username).join(" & ")}.` });
      return;
    }
  } catch (error: any) {
    next(error);
  }
};
