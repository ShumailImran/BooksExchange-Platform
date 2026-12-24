import { Request, Response } from "express";
import Stripe from "stripe";
import { User } from "../models/User";
import { PointTransaction } from "../models/PointTransaction";
import { Notification } from "../models/Notification";
import { ENV } from "../config/env";

// POST /api/payments/webhook — Stripe Webhook Endpoint (Idempotent & Signature Verified)
export const handleStripeWebhook = async (req: Request, res: Response): Promise<void> => {
  const stripeKey = process.env.STRIPE_SECRET_KEY || ENV.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ENV.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers["stripe-signature"] as string | undefined;

  let event: Stripe.Event;

  try {
    if (webhookSecret && sig) {
      if (!stripeKey) {
        console.error("[Stripe Webhook] Stripe secret key missing for signature validation.");
        res.status(500).json({ message: "Stripe configuration error." });
        return;
      }
      const stripeClient = new Stripe(stripeKey);
      event = stripeClient.webhooks.constructEvent(req.body, sig, webhookSecret);
    } else {
      if (process.env.NODE_ENV === "production" || ENV.NODE_ENV === "production") {
        console.error("[Stripe Webhook Error] Signature verification and STRIPE_WEBHOOK_SECRET are strictly required in production.");
        res.status(400).json({ error: "Missing stripe-signature or STRIPE_WEBHOOK_SECRET in production environment." });
        return;
      }
      console.warn("[Stripe Webhook] No webhook secret or signature — parsing event payload directly (DEV/TEST).");
      event = Buffer.isBuffer(req.body)
        ? JSON.parse(req.body.toString("utf-8"))
        : (typeof req.body === "string" ? JSON.parse(req.body) : req.body);
    }
  } catch (err: any) {
    console.error("[Stripe Webhook Error] Signature verification or payload parse failed:", err.message);
    res.status(400).json({ error: "Webhook signature verification failed" });
    return;
  }

  // Idempotency pre-check: skip completed events, resume pending (interrupted) events
  const existingTx = await PointTransaction.findOne({ referenceId: event.id, reason: "points_purchased" });
  if (existingTx && existingTx.status === "completed") {
    console.log(`[Stripe Webhook] Duplicate event ${event.id} ignored (already completed).`);
    res.json({ received: true, duplicate: true });
    return;
  }
  // If existingTx exists with status === "pending", an earlier delivery was interrupted.
  // Fall through to resume the credit — userId and pointsToBuy are re-derived from the
  // event payload (Stripe redelivers the identical payload on retry).

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId;
    const pointsToBuy = Number(session.metadata?.pointsToBuy);

    if (userId && pointsToBuy > 0) {
      // Step a: Insert transaction record first (skip if already pending from an interrupted delivery)
      if (!existingTx) {
        try {
          await PointTransaction.create({
            userId,
            amount: pointsToBuy,
            reason: "points_purchased",
            referenceId: event.id,
            stripeSessionId: session.id,
            status: "pending",
            balanceAfter: 0,
          });
        } catch (txErr: any) {
          if (txErr.code === 11000) {
            // Race: another concurrent delivery just inserted. Re-check status.
            const raceTx = await PointTransaction.findOne({ referenceId: event.id, reason: "points_purchased" });
            if (raceTx?.status === "completed") {
              console.log(`[Stripe Webhook] Concurrent duplicate for event ${event.id} already completed.`);
              res.json({ received: true, duplicate: true });
              return;
            }
            // status === "pending" — fall through to credit
          } else {
            throw txErr;
          }
        }
      }

      // Step b: Credit the user's balance (only reached after uniqueness is confirmed)
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId },
        { $inc: { pointsBalance: pointsToBuy } },
        { new: true }
      );

      if (!updatedUser) {
        console.error(`[Stripe Webhook] User ${userId} not found for event ${event.id}`);
        res.status(404).json({ error: "User not found" });
        return;
      }

      // Step c: Mark transaction as completed (atomic precondition: still "pending")
      const markedComplete = await PointTransaction.findOneAndUpdate(
        { referenceId: event.id, status: "pending" },
        { $set: { status: "completed", balanceAfter: updatedUser.pointsBalance } }
      );

      if (!markedComplete) {
        // Another concurrent retry already completed this — roll back our redundant $inc
        await User.updateOne({ _id: userId }, { $inc: { pointsBalance: -pointsToBuy } });
        console.log(`[Stripe Webhook] Concurrent duplicate for event ${event.id} caught at completion; rolled back.`);
        res.json({ received: true, duplicate: true });
        return;
      }

      // In-app Notification (non-critical — failure here doesn't affect correctness)
      try {
        await Notification.create({
          userId: updatedUser._id,
          title: "Points Top-Up Confirmed",
          message: `Your purchase of ${pointsToBuy} points has been confirmed and credited to your balance.`,
          type: "points",
          link: "/wallet",
        });
      } catch (notifErr) {
        console.warn("[Stripe Webhook] Notification creation failed:", notifErr);
      }

      console.log(`[Stripe Webhook] Credited ${pointsToBuy} PTS to user ${userId} (Event ${event.id}, New Balance: ${updatedUser.pointsBalance})`);
    } else {
      console.warn(`[Stripe Webhook] Missing metadata in session — userId: ${userId}, pointsToBuy: ${pointsToBuy}`);
    }
  }

  res.json({ received: true });
};

