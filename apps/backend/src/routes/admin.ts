import { Router } from "express";
import * as adminController from "../controllers/adminController";
import * as disputeController from "../controllers/disputeController";
import { requireAuth, requireAdmin } from "../middlewares/auth";

import { validateObjectIdParam } from "../middlewares/validateObjectId";

const router = Router();

// Validate all :id path parameters as valid MongoDB ObjectIds before handlers execute
router.param("id", validateObjectIdParam("id"));

// All routes here require valid JWT and real-time DB verification that role === 'admin' and !isBanned
router.use(requireAuth, requireAdmin);

// Aggregated metrics & dashboard review queues
router.get("/overview", adminController.getAdminOverview);

// User platform governance
router.get("/users", adminController.getAdminUsers);
router.patch("/users/:id/ban", adminController.toggleUserBan);

// Forum & content moderation
router.get("/moderation", adminController.getAdminModeration);
router.patch("/moderation/:type/:id", adminController.resolveModerationItem);

// Dispute adjudication with wallet points settlement
router.get("/disputes", disputeController.getAdminDisputes);
router.patch("/disputes/:id/resolve", adminController.resolveAdminDispute);

// Community stall verification & rejection
router.patch("/stalls/:id/status", adminController.updateAdminStallStatus);

// Fraud / Reciprocal points farming detection action (freeze, revert_points, dismiss)
router.post("/farming/action", adminController.handleAdminFarmingAlert);

export default router;
