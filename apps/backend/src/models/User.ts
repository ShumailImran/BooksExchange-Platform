import { Schema, model, Document } from "mongoose";
import type { IUser } from "@booksexchange/shared";

export interface IUserDoc extends Omit<IUser, "_id">, Document {
  verificationToken?: string;
  verificationTokenExpiry?: Date;
  resetPasswordToken?: string;
  resetPasswordExpiry?: Date;
}

const UserSchema = new Schema(
  {
    username:      { type: String, required: true, unique: true, trim: true },
    email:         { type: String, required: true, unique: true, lowercase: true },
    passwordHash:  { type: String, required: true },
    role:          { type: String, enum: ["member","moderator","admin"], default: "member" },
    pointsBalance: { type: Number, default: 50, min: 0 },
    avatarUrl:     String,
    bio:           String,
    wishlist:  [{ bookId: { type: Schema.Types.ObjectId, ref: "Book" }, addedAt: Date }],
    blockedUsers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    preferences: {
      notifyOnExchange: { type: Boolean, default: true },
      notifyOnMessage: { type: Boolean, default: true },
    },
    isVerified:{ type: Boolean, default: false },
    verificationToken: { type: String, select: false },
    verificationTokenExpiry: { type: Date, select: false },
    isBanned:  { type: Boolean, default: false },
    resetPasswordToken:  { type: String, select: false },
    resetPasswordExpiry: { type: Date, select: false },
    dailyPointsDate:     { type: String },
    dailyPointsEarned:   { type: Number, default: 0 },
  },
  { timestamps: true }
);

// TTL Index: Automatically delete unverified users when their verification token expires
UserSchema.index(
  { verificationTokenExpiry: 1 },
  { expireAfterSeconds: 0, partialFilterExpression: { isVerified: false } }
);

// Wishlist Index: Fast lookup for availability alerts and reference cleanup
UserSchema.index({ "wishlist.bookId": 1 });

export const User = model<IUserDoc>("User", UserSchema as any);
