import { Router } from "express";
import * as disputeController from "../controllers/disputeController";
import { requireAuth, requireAdmin } from "../middlewares/auth";

import { validateObjectIdParam } from "../middlewares/validateObjectId";

const router = Router();

// Validate all :id path parameters as valid MongoDB ObjectIds before handlers execute
router.param("id", validateObjectIdParam("id"));

// Admin Routes (must be before /:id if any)
router.get("/admin", requireAuth, requireAdmin, disputeController.getAdminDisputes);
router.patch("/admin/:id/resolve", requireAuth, requireAdmin, disputeController.resolveDispute);

// GET /api/disputes — List Disputes for User
router.get("/", requireAuth, disputeController.getDisputes);

// GET /api/disputes/:id — Get Dispute by ID
router.get("/:id", requireAuth, disputeController.getDisputeById);

// POST /api/disputes — Open a Dispute for Condition Mismatch or Non-Delivery
router.post("/", requireAuth, disputeController.createDispute);

export default router;
