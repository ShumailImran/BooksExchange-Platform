import { Schema, model, Document } from "mongoose";
import type { IDispute } from "@booksexchange/shared";

export interface IDisputeDoc extends Omit<IDispute, "_id">, Document {}

const EvidenceSchema = new Schema({ type: String, url: String, description: String, submittedBy: String, submittedAt: Date }, { _id: false });

const DisputeSchema = new Schema(
  {
    bookId:            { type: Schema.Types.ObjectId, ref: "Book", required: true },
    transactionId:     { type: String, required: true },
    initiatorId:       { type: Schema.Types.ObjectId, ref: "User", required: true },
    accusedId:         { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason:            { type: String, enum: ["book_not_received","condition_mismatch","fraudulent_listing","points_not_credited","other"], required: true },
    description:       { type: String, required: true },
    evidence:          [EvidenceSchema],
    status:            { type: String, enum: ["open","under_review","resolved_in_favor_of_initiator","resolved_in_favor_of_accused","dismissed"], default: "open" },
    moderatorId:       { type: Schema.Types.ObjectId, ref: "User" },
    aiAssessmentNotes: String,
    resolution:        String,
    resolvedAt:        Date,
  },
  { timestamps: true }
);

DisputeSchema.index({ initiatorId: 1, createdAt: -1 });
DisputeSchema.index({ accusedId: 1, createdAt: -1 });
DisputeSchema.index({ status: 1, createdAt: -1 });

export const Dispute = model<IDisputeDoc>("Dispute", DisputeSchema as any);
