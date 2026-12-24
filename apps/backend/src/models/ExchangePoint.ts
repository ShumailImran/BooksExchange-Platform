import { Schema, model, Document } from "mongoose";
import type { IExchangePoint } from "@booksexchange/shared";

export interface IExchangePointDoc extends Omit<IExchangePoint, "_id">, Document {}

const ExchangePointSchema = new Schema(
  {
    creatorId:       { type: Schema.Types.ObjectId, ref: "User", required: true },
    name:            { type: String, required: true },
    description:     String,
    location: {
      type:        { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    address:         String,
    city:            String,
    country:         String,
    contactDetails:  { email: String, phone: String, website: String, instagramHandle: String },
    activeBooksCount:{ type: Number, default: 0 },
    imageUrl:        String,
    openingHours:    String,
    timing: {
      days: { type: String, enum: ["everyday", "weekdays", "weekends", "custom"] },
      customDays: [String],
      from: String,
      to: String,
    },
    isTemporarilyClosed: { type: Boolean, default: false },
    closureNotice:       String,
    status:          { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectionReason:     String,
    potentialDuplicate: {
      stallId:        { type: Schema.Types.ObjectId, ref: "ExchangePoint" },
      stallName:      String,
      distanceMeters: Number,
    },
    isVerified:      { type: Boolean, default: false },
    isActive:        { type: Boolean, default: true },
  },
  { timestamps: true }
);

ExchangePointSchema.index({ location: "2dsphere" });
ExchangePointSchema.index({ status: 1 });
export const ExchangePoint = model<IExchangePointDoc>("ExchangePoint", ExchangePointSchema as any);
