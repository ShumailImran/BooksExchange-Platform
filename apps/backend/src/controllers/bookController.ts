import { Request, Response, NextFunction } from "express";
import { nanoid } from "nanoid";
import { Book } from "../models/Book";
import { BookHistory } from "../models/BookHistory";
import { User } from "../models/User";
import { PointTransaction } from "../models/PointTransaction";
import { AuthRequest } from "../middlewares/auth";
import { assessBookValue } from "../services/aiValuation";
import { checkForFarming } from "../services/antiFarming";
import { Exchange } from "../models/Exchange";
import { Notification } from "../models/Notification";
import { dispatchWishlistAlerts } from "../services/wishlistService";

// Helper to escape regex special characters when doing anchored location matching
const escapeRegex = (str: unknown): string =>
  typeof str === "string" ? str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : "";

// GET /api/books — Search & Filter Books
export const getBooks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      search,
      genre,
      condition,
      status = "Available",
      location,
      maxPoints,
      sort = "recent",
      page = 1,
      limit = 12,
    } = req.query as any;

    const conditions: any[] = [];

    if (status && status !== "All") {
      conditions.push({ status });
    }

    if (condition) {
      conditions.push({ condition });
    }

    if (genre) {
      const rawGenres = Array.isArray(genre)
        ? genre
        : typeof genre === "string"
        ? genre.split(",")
        : [genre];
      const validGenres: RegExp[] = [];
      for (const raw of rawGenres) {
        const g = String(raw).trim();
        if (!g || g.toLowerCase() === "all") continue;
        if (g.toLowerCase() === "classic" || g.toLowerCase() === "classics") {
          validGenres.push(new RegExp("^Classics?$", "i"));
        } else if (g.toLowerCase() === "science fiction" || g.toLowerCase() === "sci-fi") {
          validGenres.push(new RegExp("^(Science Fiction|Sci-Fi)$", "i"));
        } else if (g.toLowerCase() === "science") {
          validGenres.push(new RegExp("^(Science|Tech|Technology|Software Engineering)$", "i"));
        } else {
          validGenres.push(new RegExp(`^${escapeRegex(g)}$`, "i"));
        }
      }
      if (validGenres.length > 0) {
        conditions.push({ genre: { $in: validGenres } });
      }
    }

    if (maxPoints !== undefined && maxPoints !== null && Number(maxPoints) < 300) {
      conditions.push({ pointValue: { $lte: Number(maxPoints) } });
    }

    if (location && typeof location === "string" && location.trim()) {
      const safeLoc = escapeRegex(location.trim());
      conditions.push({
        $or: [
          { "location.city": { $regex: safeLoc, $options: "i" } },
          { "location.country": { $regex: safeLoc, $options: "i" } },
        ],
      });
    }

    if (search && typeof search === "string" && search.trim()) {
      const trimmed = search.trim();
      // For short typing prefixes (<= 3 chars), use safe regex to match substrings during debounced typing.
      // For full terms (>= 4 chars), utilize MongoDB full-text index for high performance without scans.
      if (trimmed.length <= 3) {
        const safeSearch = escapeRegex(trimmed);
        conditions.push({
          $or: [
            { title: { $regex: safeSearch, $options: "i" } },
            { author: { $regex: safeSearch, $options: "i" } },
            { tags: { $regex: safeSearch, $options: "i" } },
          ],
        });
      } else {
        conditions.push({ $text: { $search: trimmed } });
      }
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};

    // Determine sort specification
    let sortOption: any = { createdAt: -1 };
    if (sort === "points") {
      sortOption = { pointValue: 1, createdAt: -1 };
    } else if (sort === "title") {
      sortOption = { title: 1, createdAt: -1 };
    }

    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (parsedPage - 1) * parsedLimit;

    // Concurrently fetch page items, total count, and genre counts using lean projection
    const [books, total, genreCountsAgg] = await Promise.all([
      Book.find(query)
        .populate("ownerId", "username avatarUrl rating")
        .sort(sortOption)
        .skip(skip)
        .limit(parsedLimit)
        .lean(),
      Book.countDocuments(query),
      Book.aggregate([
        { $match: { status: "Available" } },
        { $unwind: "$genre" },
        {
          $group: {
            _id: "$genre",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const genreCounts: Record<string, number> = {};
    for (const item of genreCountsAgg) {
      if (item._id && typeof item._id === "string") {
        genreCounts[item._id.trim()] = (genreCounts[item._id.trim()] || 0) + item.count;
      }
    }

    res.json({
      books,
      total,
      page: parsedPage,
      totalPages: Math.ceil(total / parsedLimit) || 1,
      genreCounts,
    });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/books/valuation-preview — Get AI Point Valuation before posting
export const valuationPreview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, author, condition, description, genre, publishedYear } = req.body;
    const valuation = await assessBookValue({ title, author, condition, description, genre, publishedYear });
    res.json(valuation);
  } catch (error: any) {
    next(error);
  }
};

// POST /api/books — List a New Book
export const createBook = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      title,
      author,
      genre,
      description,
      condition,
      images,
      publishedYear,
      language,
      location,
      tags,
      isbn,
    } = req.body;

    // AI Valuation with resilient fallback
    let valuation;
    try {
      valuation = await assessBookValue({
        title,
        author,
        condition,
        description,
        genre,
        publishedYear,
      });
    } catch (valErr) {
      console.warn("[createBook] Valuation failed, falling back to default:", valErr);
      valuation = {
        suggestedPoints: 25,
        reasoning: "Rule-based baseline appraisal.",
        rarityScore: "Common" as const,
        confidence: 0.7,
      };
    }

    const digitalIdentityToken = `BK-${nanoid(10)}`;
    const bookIsbn = isbn && typeof isbn === "string" && isbn.trim() ? isbn.trim() : undefined;

    const newBook = await Book.create({
      title,
      author,
      genre: genre || [],
      description,
      condition,
      images: images || [],
      ownerId: req.userId,
      location,
      digitalIdentityToken,
      isbn: bookIsbn,
      pointValue: valuation.suggestedPoints,
      status: "Available",
      publishedYear,
      language: language || "English",
      tags: tags || [],
    });

    // Create permanent decoupled BookHistory with orphan rollback on failure
    try {
      const owner = await User.findById(req.userId).select("username");
      const ownerName = owner?.username || "Original Owner";

      await BookHistory.create({
        bookId: newBook._id,
        digitalIdentityToken,
        timeline: [
          {
            nodeId: nanoid(8),
            readerName: ownerName,
            city: location.city,
            country: location.country,
            durationWeeks: 0,
            notes: "Initial book listing created.",
            timestamp: new Date(),
          },
        ],
        totalReaders: 1,
        totalCountriesReached: [location.country || "Global"],
      });
    } catch (historyErr) {
      // Clean up orphaned book document if BookHistory creation fails
      await Book.findByIdAndDelete(newBook._id);
      throw historyErr;
    }

    // Atomic listing reward bonus (+10 points) subject to daily cap (200 points max per UTC day)
    const todayStr = new Date().toISOString().slice(0, 10);
    const MAX_DAILY_EARNED_POINTS = 200;
    const LISTING_REWARD_POINTS = 10;

    // 1. Try atomic conditional increment if today's tracker exists and daily cap not reached
    let updatedOwner = await User.findOneAndUpdate(
      {
        _id: req.userId,
        dailyPointsDate: todayStr,
        dailyPointsEarned: { $lte: MAX_DAILY_EARNED_POINTS - LISTING_REWARD_POINTS },
      },
      {
        $inc: { pointsBalance: LISTING_REWARD_POINTS, dailyPointsEarned: LISTING_REWARD_POINTS },
      },
      { new: true }
    );

    // 2. If no record for today exists yet, atomically initialize today's daily cap bucket
    if (!updatedOwner) {
      updatedOwner = await User.findOneAndUpdate(
        {
          _id: req.userId,
          dailyPointsDate: { $ne: todayStr },
        },
        {
          $set: { dailyPointsDate: todayStr, dailyPointsEarned: LISTING_REWARD_POINTS },
          $inc: { pointsBalance: LISTING_REWARD_POINTS },
        },
        { new: true }
      );
    }

    const pointsAwarded = updatedOwner ? LISTING_REWARD_POINTS : 0;

    if (pointsAwarded > 0 && updatedOwner) {
      await PointTransaction.create({
        userId: req.userId,
        amount: pointsAwarded,
        reason: "book_listed",
        referenceId: newBook._id.toString(),
        balanceAfter: updatedOwner.pointsBalance,
      });
    }

    const responseMessage = pointsAwarded > 0
      ? `Book listed successfully! You earned ${pointsAwarded} reward points.`
      : "Book listed successfully! (Daily reward points limit reached)";

    // Send HTTP 201 immediately
    res.status(201).json({
      message: responseMessage,
      pointsAwarded,
      book: newBook,
      valuation,
    });

    // Un-awaited fire-and-forget background alert fan-out
    void dispatchWishlistAlerts(newBook, req.userId);
  } catch (error: any) {
    next(error);
  }
};

// PUT /api/books/:id — Edit Book Listing (Only while status is Available)
export const updateBook = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await Book.findById(req.params.id);
    if (!existing) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    if (existing.ownerId.toString() !== req.userId) {
      res.status(403).json({ message: "You are not authorized to edit this book listing." });
      return;
    }

    if (existing.status !== "Available") {
      res.status(400).json({ message: "Book cannot be edited while involved in a pending exchange." });
      return;
    }

    const {
      title,
      author,
      description,
      genre,
      condition,
      images,
      publishedYear,
      language,
      location,
      tags,
    } = req.body;

    const updateFields: any = {};
    if (title !== undefined) updateFields.title = title;
    if (author !== undefined) updateFields.author = author;
    if (description !== undefined) updateFields.description = description;
    if (genre !== undefined) updateFields.genre = genre;
    if (condition !== undefined) updateFields.condition = condition;
    if (images !== undefined) updateFields.images = images;
    if (publishedYear !== undefined) updateFields.publishedYear = publishedYear;
    if (language !== undefined) updateFields.language = language;
    if (tags !== undefined) updateFields.tags = tags;
    if (location !== undefined) {
      updateFields.location = {
        city: location.city ?? existing.location?.city ?? "",
        country: location.country ?? existing.location?.country ?? "",
      };
    }

    // Only recalculate AI valuation if valuation attributes ACTUALLY changed
    const hasValuationChanged =
      (title !== undefined && title !== existing.title) ||
      (author !== undefined && author !== existing.author) ||
      (condition !== undefined && condition !== existing.condition) ||
      (description !== undefined && description !== existing.description) ||
      (publishedYear !== undefined && publishedYear !== existing.publishedYear);

    if (hasValuationChanged) {
      try {
        const valuation = await assessBookValue({
          title: updateFields.title ?? existing.title,
          author: updateFields.author ?? existing.author,
          condition: (updateFields.condition ?? existing.condition) as any,
          description: updateFields.description ?? existing.description,
          genre: updateFields.genre ?? existing.genre,
          publishedYear: updateFields.publishedYear ?? existing.publishedYear,
        });
        if (valuation?.suggestedPoints) {
          updateFields.pointValue = valuation.suggestedPoints;
        }
      } catch (valErr) {
        console.warn("[updateBook] Valuation recalculation skipped:", valErr);
      }
    }

    // Atomic update conditioned on status === "Available" to eliminate check-then-act races
    const updatedBook = await Book.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId, status: "Available" },
      { $set: updateFields },
      { new: true }
    );

    if (!updatedBook) {
      res.status(400).json({ message: "Book is no longer available to edit (status may have changed)." });
      return;
    }

    res.json({ message: "Book updated successfully", book: updatedBook });
  } catch (error: any) {
    next(error);
  }
};

// DELETE /api/books/:id — Delete Book Listing (Atomic check-and-delete)
export const deleteBook = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Atomic deletion conditioned on status === "Available" and ownerId
    const deletedBook = await Book.findOneAndDelete({
      _id: req.params.id,
      ownerId: req.userId,
      status: "Available",
    });

    if (!deletedBook) {
      const existing = await Book.findById(req.params.id);
      if (!existing) {
        res.status(404).json({ message: "Book not found" });
        return;
      }
      if (existing.ownerId.toString() !== req.userId) {
        res.status(403).json({ message: "You are not authorized to delete this book listing." });
        return;
      }
      res.status(400).json({ message: "Book cannot be deleted while involved in an active exchange." });
      return;
    }

    // Reverse listing reward bonus to prevent list/delete farming loop
    const listingTx = await PointTransaction.findOne({
      userId: req.userId,
      referenceId: req.params.id,
      reason: "book_listed",
    });

    if (listingTx) {
      const updatedUser = await User.findByIdAndUpdate(
        req.userId,
        { $inc: { pointsBalance: -listingTx.amount } },
        { new: true }
      );

      await PointTransaction.create({
        userId: req.userId,
        amount: -listingTx.amount,
        reason: "exchange_refunded",
        referenceId: req.params.id,
        balanceAfter: updatedUser?.pointsBalance ?? 0,
      });
    }

    // Only clean up BookHistory if it has no subsequent reader journey notes
    const history = await BookHistory.findOne({ bookId: req.params.id });
    if (history && history.timeline.length <= 1) {
      await BookHistory.deleteOne({ _id: history._id });
    }

    // Clean up references in other users' wishlists
    await User.updateMany(
      { "wishlist.bookId": req.params.id },
      { $pull: { wishlist: { bookId: req.params.id } } }
    );

    res.json({ message: "Book listing deleted successfully." });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/books/:id — Single Book Detail (Atomic viewCount increment)
export const getBookById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    )
      .populate("ownerId", "username avatarUrl rating")
      .lean();

    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    res.json({ book });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/books/:id/request — Request & Exchange Book (With Atomic Guards & Compensating Ledger)
export const requestBookExchange = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  let bookLocked = false;
  let pointsDeducted = false;
  let lockedBookId: any = null;
  let pointsToRefund = 0;

  try {
    const book = await Book.findById(req.params.id);
    if (!book) { res.status(404).json({ message: "Book not found" }); return; }
    if (book.status !== "Available") { res.status(400).json({ message: "Book is not available for exchange." }); return; }
    if (book.ownerId.toString() === req.userId) { res.status(400).json({ message: "You cannot request your own book." }); return; }

    const buyer = await User.findById(req.userId);
    const seller = await User.findById(book.ownerId);

    if (!buyer || !seller) { res.status(404).json({ message: "User not found" }); return; }

    // Anti-farming check
    const farmingCheck = await checkForFarming({ userId: req.userId!, targetBookId: book._id.toString() });
    if (farmingCheck.blockedAction) {
      res.status(400).json({ message: farmingCheck.reason });
      return;
    }

    // Point balance check
    if (buyer.pointsBalance < book.pointValue) {
      res.status(402).json({
        message: `Insufficient points balance. You need ${book.pointValue} points, but have ${buyer.pointsBalance}. Buy points to proceed!`,
        requiredPoints: book.pointValue,
        currentPoints: buyer.pointsBalance,
      });
      return;
    }

    // 1. Atomic Compare-And-Swap on Book status to prevent race conditions & duplicate exchanges
    const updatedBook = await Book.findOneAndUpdate(
      { _id: book._id, status: "Available" },
      { $set: { status: "Requested" } },
      { new: true }
    );
    if (!updatedBook) {
      res.status(400).json({ message: "Book is not available for exchange." });
      return;
    }
    bookLocked = true;
    lockedBookId = updatedBook._id;

    // 2. Atomic Points Deduction with precondition filter to prevent negative/overdrawn balances
    const updatedBuyer = await User.findOneAndUpdate(
      { _id: req.userId, pointsBalance: { $gte: updatedBook.pointValue } },
      { $inc: { pointsBalance: -updatedBook.pointValue } },
      { new: true }
    );
    if (!updatedBuyer) {
      // Compensating rollback: release book lock back to Available
      await Book.updateOne({ _id: updatedBook._id, status: "Requested" }, { $set: { status: "Available" } });
      res.status(402).json({
        message: `Insufficient points balance. You need ${updatedBook.pointValue} points to proceed.`,
        requiredPoints: updatedBook.pointValue,
      });
      return;
    }
    pointsDeducted = true;
    pointsToRefund = updatedBook.pointValue;

    // Log Points Audits
    await PointTransaction.create({
      userId: updatedBuyer._id,
      amount: -updatedBook.pointValue,
      reason: "exchange_held",
      referenceId: updatedBook._id.toString(),
      balanceAfter: updatedBuyer.pointsBalance,
    });

    const exchange = await Exchange.create({
      bookId: updatedBook._id,
      buyerId: updatedBuyer._id,
      sellerId: seller._id,
      status: "Pending",
      pointsHeld: updatedBook.pointValue,
    });

    // Send HTTP response immediately
    res.json({
      message: `Success! ${updatedBook.pointValue} points have been reserved. Waiting for seller to accept.`,
      book: updatedBook,
      exchange,
      newBalance: updatedBuyer.pointsBalance,
    });

    // Non-critical seller notification (fire-and-forget; never corrupts exchange state)
    void Notification.create({
      userId: seller._id,
      title: "New Exchange Request",
      message: `${updatedBuyer.username} has requested '${updatedBook.title}'. Please accept or decline.`,
      type: "exchange",
      link: "/exchanges",
    }).catch((notifErr) => {
      console.error("[requestBookExchange] Seller notification failed:", notifErr);
    });
  } catch (error: any) {
    if (pointsDeducted) {
      const refundedBuyer = await User.findByIdAndUpdate(
        req.userId,
        { $inc: { pointsBalance: pointsToRefund } },
        { new: true }
      );
      await PointTransaction.create({
        userId: req.userId,
        amount: pointsToRefund,
        reason: "exchange_refunded",
        referenceId: lockedBookId?.toString() || req.params.id,
        balanceAfter: refundedBuyer?.pointsBalance ?? 0,
      }).catch((ptErr) => console.error("[requestBookExchange] Failed to log refund transaction:", ptErr));
    }
    if (bookLocked && lockedBookId) {
      await Book.updateOne({ _id: lockedBookId, status: "Requested" }, { $set: { status: "Available" } });
    }
    next(error);
  }
};

// GET /api/books/:id/history — Retrieve Permanent Living Book History (Parallel lean queries)
export const getBookHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const [history, book] = await Promise.all([
      BookHistory.findOne({ bookId: id }).lean(),
      Book.findById(id).select("title author condition images pointValue status").lean(),
    ]);

    if (!history) {
      res.status(404).json({ message: "Book timeline history not found." });
      return;
    }

    res.json({ history, book });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/books/:id/history/notes — Add Reader Entry to Book History (Atomic $push with bounds)
export const addBookHistoryNote = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { city, country, durationWeeks, notes, rating } = req.body;

    const book = await Book.findById(id).select("ownerId");
    if (!book) {
      res.status(404).json({ message: "Book not found." });
      return;
    }

    if (book.ownerId.toString() !== req.userId) {
      res.status(403).json({ message: "Only the current owner of this book can add a journey note to its timeline." });
      return;
    }

    // Sanitize and bound input to prevent document bloat and spam
    const sanitizedNotes = typeof notes === "string" ? notes.slice(0, 1000) : "";
    const cleanCity = typeof city === "string" && city.trim() ? city.trim().slice(0, 100) : "Global";
    const cleanCountry = typeof country === "string" && country.trim() ? country.trim().slice(0, 100) : "Global";

    const user = await User.findById(req.userId).select("username avatarUrl");

    const newEntry = {
      nodeId: nanoid(8),
      readerName: user?.username || "A Reader",
      readerAvatarUrl: user?.avatarUrl,
      city: cleanCity,
      country: cleanCountry,
      durationWeeks: Math.max(1, Math.min(52, Number(durationWeeks) || 1)),
      notes: sanitizedNotes,
      rating: rating ? Math.max(1, Math.min(5, Number(rating))) : undefined,
      timestamp: new Date(),
    };

    // Atomic update: capped timeline (max 100 items), increment totalReaders, unique countries
    const updatedHistory = await BookHistory.findOneAndUpdate(
      { bookId: id },
      {
        $push: {
          timeline: {
            $each: [newEntry],
            $slice: -100,
          },
        },
        $inc: { totalReaders: 1 },
        $addToSet: { totalCountriesReached: cleanCountry },
      },
      { new: true }
    );

    if (!updatedHistory) {
      res.status(404).json({ message: "Book history not found." });
      return;
    }

    res.json({
      message: "Reading experience added to book history timeline!",
      timeline: updatedHistory.timeline,
      totalReaders: updatedHistory.totalReaders,
      totalCountriesReached: updatedHistory.totalCountriesReached,
    });
  } catch (error: any) {
    next(error);
  }
};
