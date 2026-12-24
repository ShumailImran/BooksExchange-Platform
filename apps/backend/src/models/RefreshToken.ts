import mongoose, { Schema, Document } from "mongoose";

export interface IRefreshToken extends Document {
  userId: mongoose.Types.ObjectId;
  token: string;
  expiresAt: Date;
  isRevoked: boolean;
  revokedAt?: Date | null;
  replacedByToken?: string | null;
  userAgent?: string | null;
  ipAddress?: string | null;
  createdAt: Date;
}

const RefreshTokenSchema = new Schema<IRefreshToken>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  isRevoked: { type: Boolean, default: false },
  revokedAt: { type: Date, default: null },
  replacedByToken: { type: String, default: null, index: true },
  userAgent: { type: String, default: null },
  ipAddress: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

// TTL index to automatically purge expired tokens after 7 days
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
// Compound index for atomic CAS query optimization
RefreshTokenSchema.index({ token: 1, isRevoked: 1, expiresAt: 1 });

export const RefreshToken = mongoose.model<IRefreshToken>("RefreshToken", RefreshTokenSchema);
