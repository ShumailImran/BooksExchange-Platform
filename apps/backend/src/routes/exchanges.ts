import { Router } from "express";
import * as exchangeController from "../controllers/exchangeController";
import { requireAuth } from "../middlewares/auth";

import { validateObjectIdParam } from "../middlewares/validateObjectId";

const router = Router();

// Validate all :id path parameters as valid MongoDB ObjectIds before handlers execute
router.param("id", validateObjectIdParam("id"));

router.use(requireAuth);

router.get("/", exchangeController.getExchanges);
router.post("/:id/accept", exchangeController.acceptExchange);
router.post("/:id/decline", exchangeController.declineExchange);
router.post("/:id/dropoff", exchangeController.dropOffExchange);
router.post("/:id/pickup", exchangeController.pickupExchange);

export default router;
