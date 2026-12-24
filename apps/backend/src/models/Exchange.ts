import { Schema, model, Document } from "mongoose";
import type { IExchange } from "@booksexchange/shared";

export interface IExchangeDoc extends Omit<IExchange, "_id">, Document {}

const ExchangeSchema = new Schema(
  {
    bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true },
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Declined", "Dropped_Off", "Completed", "Cancelled"],
      default: "Pending",
      required: true,
    },
    pointsHeld: { type: Number, required: true },
    stallId: { type: Schema.Types.ObjectId, ref: "ExchangePoint" },
  },
  { timestamps: true }
);

ExchangeSchema.index({ buyerId: 1 });
ExchangeSchema.index({ sellerId: 1 });
ExchangeSchema.index({ bookId: 1 });
ExchangeSchema.index({ status: 1 });

export const Exchange = model<IExchangeDoc>("Exchange", ExchangeSchema as any);
