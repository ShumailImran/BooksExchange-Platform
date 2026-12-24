import { Book } from "../models/Book";
import { User } from "../models/User";
import { Notification } from "../models/Notification";

const escapeRegex = (str: string): string =>
  str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sanitizeHtml = (str: string): string =>
  str.replace(/[<>&"']/g, (m) => {
    switch (m) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case '"': return "&quot;";
      case "'": return "&#39;";
      default: return m;
    }
  });

/**
 * Asynchronously checks for users who added earlier editions or copies of this book
 * to their wishlist, and creates availability notifications.
 *
 * Designed as a non-blocking fire-and-forget background worker:
 * - Compares matching title/author entries using indexed wishlist.bookId
 * - Deduplicates recipient user IDs
 * - Batches Notification.insertMany in chunks of 500
 * - Self-contained error handling ensuring caller never has unhandled rejections
 */
export async function dispatchWishlistAlerts(
  book: { _id: any; title: string; author: string },
  creatorUserId?: string
): Promise<void> {
  try {
    const cleanTitle = typeof book.title === "string" ? book.title.trim() : "";
    const cleanAuthor = typeof book.author === "string" ? book.author.trim() : "";

    if (!cleanTitle || !cleanAuthor) return;

    // Locate other book copies matching the same title and author
    const matchingBooks = await Book.find({
      _id: { $ne: book._id },
      title: { $regex: `^${escapeRegex(cleanTitle)}$`, $options: "i" },
      author: { $regex: `^${escapeRegex(cleanAuthor)}$`, $options: "i" },
    })
      .select("_id")
      .lean();

    if (matchingBooks.length === 0) return;

    const matchingBookIds = matchingBooks.map((b) => b._id);
    const userQuery: any = {
      "wishlist.bookId": { $in: matchingBookIds },
      isBanned: { $ne: true },
    };
    if (creatorUserId) {
      userQuery._id = { $ne: creatorUserId };
    }

    const interestedUsers = await User.find(userQuery).select("_id").lean();
    if (interestedUsers.length === 0) return;

    // Deduplicate user IDs to ensure each user receives only 1 alert per listing event
    const uniqueUserIds = Array.from(new Set(interestedUsers.map((u) => u._id.toString())));

    const safeTitle = sanitizeHtml(cleanTitle);
    const safeAuthor = sanitizeHtml(cleanAuthor);

    const notifications = uniqueUserIds.map((userId) => ({
      userId,
      title: "Wishlist Item Available!",
      message: `Good news! A new copy of "${safeTitle}" by ${safeAuthor} was just listed. Check it out!`,
      type: "system" as const,
      link: `/books/${book._id}`,
      isRead: false,
    }));

    // Chunk notification inserts to prevent memory saturation and payload limits on high-volume alerts
    const CHUNK_SIZE = 500;
    for (let i = 0; i < notifications.length; i += CHUNK_SIZE) {
      const chunk = notifications.slice(i, i + CHUNK_SIZE);
      await Notification.insertMany(chunk, { ordered: false });
    }
  } catch (error) {
    console.error("[wishlistService] Error dispatching wishlist availability alerts:", error);
  }
}
