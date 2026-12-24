import { Router } from "express";
import * as exchangePointController from "../controllers/exchangePointController";
import { requireAuth, requireAdmin } from "../middlewares/auth";

import { validateObjectIdParam } from "../middlewares/validateObjectId";

const router = Router();

// Validate all :id path parameters as valid MongoDB ObjectIds before handlers execute
router.param("id", validateObjectIdParam("id"));

// Public route: Get nearby active & approved exchange stalls
router.get("/", exchangePointController.getExchangePoints);

// Authenticated route: Get current user's submitted stalls
router.get("/my-stalls", requireAuth, exchangePointController.getMyExchangePoints);
router.put("/my-stalls/:id", requireAuth, exchangePointController.updateMyExchangePoint);
router.delete("/my-stalls/:id", requireAuth, exchangePointController.withdrawMyExchangePoint);

// Admin Routes (protected by requireAuth and requireAdmin)
router.get("/admin", requireAuth, requireAdmin, exchangePointController.getAdminExchangePoints);
router.patch("/admin/:id/status", requireAuth, requireAdmin, exchangePointController.updateExchangePointStatus);
router.put("/admin/:id", requireAuth, requireAdmin, exchangePointController.updateExchangePointAdmin);
router.delete("/admin/:id", requireAuth, requireAdmin, exchangePointController.deleteExchangePointAdmin);

// Public route: Get single exchange point by ID (must be after /admin and /my-stalls)
router.get("/:id", exchangePointController.getExchangePointById);

// Authenticated route: Register a new community stall
router.post("/", requireAuth, exchangePointController.createExchangePoint);

export default router;
