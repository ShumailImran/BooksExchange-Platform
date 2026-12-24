import { Router } from "express";
import * as bookController from "../controllers/bookController";
import { requireAuth } from "../middlewares/auth";
import { bookCreationLimiter } from "../middlewares/rateLimiters";
import { validate } from "../validators/validate";
import {
  createBookSchema,
  updateBookSchema,
  getBooksQuerySchema,
  valuationPreviewSchema,
} from "../validators/bookSchemas";

import { validateObjectIdParam } from "../middlewares/validateObjectId";

const router = Router();

// Validate all :id path parameters as valid MongoDB ObjectIds before handlers execute
router.param("id", validateObjectIdParam("id"));

// GET /api/books — Search & Filter Books (query validated)
router.get("/", validate(getBooksQuerySchema, "query"), bookController.getBooks);

// POST /api/books/valuation-preview — Get AI Point Valuation before posting
router.post("/valuation-preview", validate(valuationPreviewSchema), bookController.valuationPreview);

// POST /api/books — List a New Book (rate limited per authenticated user & schema validated)
router.post("/", requireAuth, bookCreationLimiter, validate(createBookSchema), bookController.createBook);

// PUT /api/books/:id — Edit Book Listing (Only while Available)
router.put("/:id", requireAuth, validate(updateBookSchema), bookController.updateBook);

// DELETE /api/books/:id — Delete Book Listing (Only while Available)
router.delete("/:id", requireAuth, bookController.deleteBook);

// GET /api/books/:id — Single Book Detail
router.get("/:id", bookController.getBookById);

// POST /api/books/:id/request — Request & Exchange Book with Point Transfer & Anti-Farming Guard
router.post("/:id/request", requireAuth, bookController.requestBookExchange);

// GET /api/books/:id/history — Retrieve Permanent Living Book History
router.get("/:id/history", bookController.getBookHistory);

// POST /api/books/:id/history/notes — Add Reader Entry to Book History
router.post("/:id/history/notes", requireAuth, bookController.addBookHistoryNote);

export default router;
