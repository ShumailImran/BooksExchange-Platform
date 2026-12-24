import { Schema, model, Document } from "mongoose";
import type { IBookHistory } from "@booksexchange/shared";

export interface IBookHistoryDoc extends Omit<IBookHistory, "_id">, Document {}

const TimelineNodeSchema = new Schema({
  nodeId:         { type: String, required: true },
  readerName:     { type: String, required: true },
  readerAvatarUrl:String,
  city:           { type: String, required: true },
  country:        { type: String, required: true },
  durationWeeks:  Number,
  notes:          String,
  rating:         { type: Number, min: 1, max: 5 },
  timestamp:      { type: Date, default: Date.now },
}, { _id: false });

const BookHistorySchema = new Schema(
  {
    bookId:               { type: Schema.Types.ObjectId, ref: "Book", required: true },
    digitalIdentityToken: { type: String, required: true, unique: true },
    timeline:             [TimelineNodeSchema],
    totalReaders:         { type: Number, default: 0 },
    totalCountriesReached:[String],
  },
  { timestamps: true }
);

BookHistorySchema.index({ bookId: 1 });

export const BookHistory = model<IBookHistoryDoc>("BookHistory", BookHistorySchema as any);
