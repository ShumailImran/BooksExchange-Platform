import { Schema, model, Document } from "mongoose";
import type { IBook } from "@booksexchange/shared";

export interface IBookDoc extends Omit<IBook, "_id">, Document {}

const BookSchema = new Schema(
  {
    title:                { type: String, required: true },
    author:               { type: String, required: true },
    genre:                [String],
    description:          { type: String, required: true },
    condition:            { type: String, enum: ["New","Like New","Good","Fair","Poor"], required: true },
    images:               [String],
    ownerId:              { type: Schema.Types.ObjectId, ref: "User", required: true },
    location:             { 
      city: { type: String, required: true },
      country: { type: String, required: true }
    },
    digitalIdentityToken: { type: String, required: true, unique: true },
    pointValue:           { type: Number, required: true, min: 1 },
    status:               { type: String, enum: ["Available","Requested","In-Transit","Exchanged"], default: "Available" },
    isbn:                 String,
    publishedYear:        Number,
    language:             { type: String, default: "English" },
    pageCount:            Number,
    tags:                 [String],
    viewCount:            { type: Number, default: 0 },
  },
  { timestamps: true }
);

BookSchema.index({ title: "text", author: "text", tags: "text" });
BookSchema.index({ status: 1, createdAt: -1 });
BookSchema.index({ ownerId: 1, createdAt: -1 });
export const Book = model<IBookDoc>("Book", BookSchema as any);
