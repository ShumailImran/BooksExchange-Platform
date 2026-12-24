import { Router } from "express";
import * as userController from "../controllers/userController";
import { requireAuth } from "../middlewares/auth";
import { paymentLimiter } from "../middlewares/rateLimiters";
import { validate } from "../validators/validate";
import {
  updateProfileSchema,
  toggleWishlistSchema,
  purchasePointsSchema,
} from "../validators/userSchemas";

import { validateObjectIdParam } from "../middlewares/validateObjectId";

const router = Router();

// Validate all :userId path parameters as valid MongoDB ObjectIds before handlers execute
router.param("userId", validateObjectIdParam("userId"));

// GET /api/users/me — Get Current User Profile with Active Listings & Wishlist
router.get("/me", requireAuth, userController.getProfile);

// GET /api/users/me/dashboard — Aggregated Dashboard Stats
router.get("/me/dashboard", requireAuth, userController.getDashboardStats);

// PUT /api/users/me — Update Profile (validated)
router.put("/me", requireAuth, validate(updateProfileSchema), userController.updateProfile);

// DELETE /api/users/me — Delete Account (with history anonymization)
router.delete("/me", requireAuth, userController.deleteAccount);

// POST /api/users/me/wishlist — Toggle Book Wishlist (validated)
router.post("/me/wishlist", requireAuth, validate(toggleWishlistSchema), userController.toggleWishlist);

// GET /api/users/me/transactions — Get Points Transaction History Log
router.get("/me/transactions", requireAuth, userController.getPointTransactions);

// POST /api/users/purchase-points — Buy Points with Money (rate-limited, validated)
router.post("/purchase-points", requireAuth, paymentLimiter, validate(purchasePointsSchema), userController.purchasePoints);

// GET /api/users/public/:userId — Get Public User Profile
router.get("/public/:userId", userController.getPublicProfile);

// PUT /api/users/me/security — Change Password
router.put("/me/security", requireAuth, userController.updateSecurity);

// PUT /api/users/me/preferences — Update notification preferences
router.put("/me/preferences", requireAuth, userController.updatePreferences);

// POST /api/users/me/blocks/:userId — Block a User
router.post("/me/blocks/:userId", requireAuth, userController.blockUser);

// DELETE /api/users/me/blocks/:userId — Unblock a User
router.delete("/me/blocks/:userId", requireAuth, userController.unblockUser);

export default router;
