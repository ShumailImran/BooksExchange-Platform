import mongoose, { Schema, Document } from "mongoose";

export interface IPointTransaction extends Document {
  userId: mongoose.Types.ObjectId;
  amount: number; // Positive for earned/purchased, negative for spent
  reason: "welcome_bonus" | "book_listed" | "exchange_spent" | "exchange_earned" | "exchange_held" | "exchange_refunded" | "points_purchased" | "dispute_refund";
  referenceId?: string;
  stripeSessionId?: string;
  status?: "pending" | "completed";
  balanceAfter: number;
  createdAt: Date;
}

const PointTransactionSchema = new Schema<IPointTransaction>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  amount: { type: Number, required: true },
  reason: {
    type: String,
    enum: ["welcome_bonus", "book_listed", "exchange_spent", "exchange_earned", "exchange_held", "exchange_refunded", "points_purchased", "dispute_refund"],
    required: true,
  },
  referenceId: { type: String, index: true },
  stripeSessionId: { type: String },
  status: { type: String, enum: ["pending", "completed"] },
  balanceAfter: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

// Enforce strict uniqueness for Stripe purchase events to guarantee webhook idempotency
PointTransactionSchema.index(
  { referenceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      reason: "points_purchased",
      referenceId: { $type: "string" },
    },
    name: "unique_purchased_referenceId",
  }
);

export const PointTransaction = mongoose.model<IPointTransaction>("PointTransaction", PointTransactionSchema);
