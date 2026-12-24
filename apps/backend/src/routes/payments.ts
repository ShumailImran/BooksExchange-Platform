import { Router, raw } from "express";
import * as paymentController from "../controllers/paymentController";

const router = Router();

// POST /api/payments/webhook (uses raw body for Stripe signature validation)
// NOTE: No rate limiter here — Stripe sends webhook events in bursts.
// Signature verification via STRIPE_WEBHOOK_SECRET is the proper protection.
router.post(
  "/webhook",
  raw({ type: "application/json" }),
  paymentController.handleStripeWebhook
);


export default router;
