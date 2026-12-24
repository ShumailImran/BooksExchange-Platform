import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { RefreshToken } from "../models/RefreshToken";
import { ENV } from "../config/env";
import { AuthRequest } from "../middlewares/auth";
import crypto from "crypto";
import { sendVerificationEmail, sendPasswordResetEmail } from "../services/email";
import {
  REFRESH_TOKEN_EXPIRY_DAYS,
  getRefreshTokenCookieOptions,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} from "../config/cookies";

const GRACE_PERIOD_MS = 4000; // 4-second single-hop grace window for browser/network race conditions


// Shared helper to verify account is active and not banned (enforced on both CAS winner and grace paths)
const getActiveUserOrReject = async (userId: string | any): Promise<any | null> => {
  const user = await User.findById(userId);
  if (!user || user.isBanned) return null;
  return user;
};

// Helper to generate access & refresh tokens
const generateTokenPair = async (userId: string, role: string, res: Response, req?: Request) => {
  const accessToken = jwt.sign(
    { userId, role },
    ENV.JWT_SECRET,
    { expiresIn: "15m" } // Short-lived access token per Security Checklist §1
  );

  const refreshTokenValue = crypto.randomBytes(40).toString("hex");
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

  await RefreshToken.create({
    userId,
    token: refreshTokenValue,
    expiresAt,
    isRevoked: false,
    userAgent: req?.headers["user-agent"] || null,
    ipAddress: req?.ip || null,
  });

  setRefreshTokenCookie(res, refreshTokenValue, expiresAt);

  return { accessToken };
};

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Zod middleware has already validated & parsed req.body
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      res.status(409).json({ message: "User with this email or username already exists." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12); // Cost factor 12 per Security Checklist §1

    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenHash = crypto.createHash("sha256").update(verificationToken).digest("hex");
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const newUser = await User.create({
      username,
      email,
      passwordHash,
      pointsBalance: 50, // Welcome reward bonus
      wishlist: [],
      verificationToken: verificationTokenHash,
      verificationTokenExpiry,
    });

    // Non-blocking email dispatch in background so registration responds immediately
    sendVerificationEmail(newUser.email, verificationToken).catch((emailError) => {
      console.error("[Auth] Failed to send verification email:", emailError);
    });

    res.status(201).json({
      message: "Registration successful. Please check your email to verify your account.",
      user: {
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        pointsBalance: newUser.pointsBalance,
        role: newUser.role,
        isVerified: newUser.isVerified,
        preferences: newUser.preferences,
        blockedUsers: newUser.blockedUsers,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Zod middleware has already validated & parsed req.body
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    if (user.isBanned) {
      res.status(403).json({ message: "Your account has been suspended due to policy violation." });
      return;
    }

    if (user.isVerified === false) {
      res.status(403).json({ message: "Please verify your email address before logging in. Check your inbox for the verification link." });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    const { accessToken } = await generateTokenPair(user._id.toString(), user.role, res, req);

    res.json({
      message: "Login successful",
      token: accessToken,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        pointsBalance: user.pointsBalance,
        role: user.role,
        avatarUrl: user.avatarUrl,
        isVerified: user.isVerified,
        preferences: user.preferences,
        blockedUsers: user.blockedUsers,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const refreshTokenValue = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshTokenValue) {
      res.status(401).json({ message: "Refresh token is missing." });
      return;
    }

    const now = new Date();

    // 1. Peek at candidate token to verify it is unrevoked and not expired.
    // If it's already revoked, expired, or invalid, skip directly to Path 2 (grace / reuse analysis).
    const candidateDoc = await RefreshToken.findOne({
      token: refreshTokenValue,
      isRevoked: false,
      expiresAt: { $gt: now },
    });

    if (candidateDoc) {
      const user = await getActiveUserOrReject(candidateDoc.userId);
      if (!user) {
        res.status(401).json({ message: "User account invalid or suspended." });
        return;
      }

      const candidateNewToken = crypto.randomBytes(40).toString("hex");
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

      // 2. CREATE SUCCESSOR FIRST:
      // The successor document is committed to MongoDB BEFORE the old document's
      // replacedByToken pointer is set to reference it.
      const newDoc = await RefreshToken.create({
        userId: user._id,
        token: candidateNewToken,
        expiresAt,
        isRevoked: false,
        userAgent: req.headers["user-agent"] || null,
        ipAddress: req.ip || null,
      });

      // 3. ATOMIC CAS FLIP:
      // Atomically rotate old token (isRevoked: false -> true), setting replacedByToken to the
      // now-already-existing successor token.
      const rotatedDoc = await RefreshToken.findOneAndUpdate(
        {
          token: refreshTokenValue,
          isRevoked: false,
          expiresAt: { $gt: now },
        },
        {
          $set: {
            isRevoked: true,
            revokedAt: now,
            replacedByToken: candidateNewToken,
          },
        },
        { new: false }
      );

      if (rotatedDoc) {
        // CAS WINNER: Successfully rotated session
        setRefreshTokenCookie(res, candidateNewToken, expiresAt);

        const accessToken = jwt.sign(
          { userId: user._id.toString(), role: user.role },
          ENV.JWT_SECRET,
          { expiresIn: "15m" }
        );

        res.json({ token: accessToken });
        return;
      }

      // CAS LOSER: Another concurrent request won the CAS race.
      // Clean up the orphaned candidate successor document.
      await RefreshToken.deleteOne({ _id: newDoc._id });
      // Fall through cleanly to Path 2 (grace evaluation against the winner's already-persisted successor)
    }

    // =========================================================================
    // PATH 2: CAS LOSER or INVALID/REVOKED/EXPIRED TOKEN
    // =========================================================================
    const existingDoc = await RefreshToken.findOne({ token: refreshTokenValue });

    // Sub-case 2.1: Invalid token (not found in database)
    if (!existingDoc) {
      res.status(401).json({ message: "Invalid refresh token." });
      return;
    }

    // Sub-case 2.2: Expired token
    if (existingDoc.expiresAt <= now) {
      res.status(401).json({ message: "Expired refresh token." });
      return;
    }

    // Sub-case 2.3 & 2.4: Token is revoked -> Evaluate single-hop grace gate
    if (existingDoc.isRevoked) {
      const timeSinceRevocation = existingDoc.revokedAt
        ? now.getTime() - existingDoc.revokedAt.getTime()
        : Infinity;

      // Gate A: Within tight grace window (<= 4000ms)
      const isWithinGraceWindow = timeSinceRevocation <= GRACE_PERIOD_MS;

      // Gate B: Single-hop lineage check (immediate successor exists, is unrevoked, not expired)
      // Because the CAS winner creates its successor BEFORE setting replacedByToken,
      // successorDoc is GUARANTEED to already exist in MongoDB. Zero polling required.
      let successorDoc = null;
      if (existingDoc.replacedByToken) {
        successorDoc = await RefreshToken.findOne({
          token: existingDoc.replacedByToken,
          isRevoked: false,
          expiresAt: { $gt: now },
        });
      }

      // Gate C: Heuristic client consistency (User-Agent anomaly check)
      const incomingUA = req.headers["user-agent"] || "";
      const storedUA = existingDoc.userAgent || "";
      const isSameClient = !storedUA || incomingUA === storedUA;

      // Check if eligible for grace
      if (isWithinGraceWindow && successorDoc && isSameClient) {
        const user = await getActiveUserOrReject(existingDoc.userId);
        if (!user) {
          res.status(401).json({ message: "User account invalid or suspended." });
          return;
        }

        // Legitimate in-flight race condition / rapid reload:
        // Do NOT revoke sessions. Do NOT clear cookie.
        // Refresh client cookie with active successor token and return valid access token.
        setRefreshTokenCookie(res, successorDoc.token, successorDoc.expiresAt);

        const accessToken = jwt.sign(
          { userId: user._id.toString(), role: user.role },
          ENV.JWT_SECRET,
          { expiresIn: "15m" }
        );

        res.json({ token: accessToken });
        return;
      }

      // =========================================================================
      // Sub-case 2.4: GRACE DENIED (True replay attack or out-of-bounds reuse)
      // =========================================================================
      let denialReason = "EXPIRED_GRACE_WINDOW";
      if (!isSameClient) denialReason = "USER_AGENT_MISMATCH";
      else if (!successorDoc) denialReason = "MULTI_HOP_OR_REVOKED_SUCCESSOR";

      // Structured Security Alert
      console.warn(
        JSON.stringify({
          event: "SECURITY_ALERT_TOKEN_REUSE",
          severity: "CRITICAL",
          userId: existingDoc.userId,
          tokenPrefix: refreshTokenValue.slice(0, 8),
          denialReason,
          timeSinceRevocationMs: timeSinceRevocation,
          clientIp: req.ip,
          expectedUA: storedUA,
          actualUA: incomingUA,
          timestamp: now.toISOString(),
        })
      );

      // Mass-revoke ALL sessions for this user across MongoDB
      await RefreshToken.updateMany({ userId: existingDoc.userId }, { isRevoked: true });

      clearRefreshTokenCookie(res);

      res.status(401).json({
        message: "Token reuse detected. Account sessions revoked for security.",
      });
      return;
    }

    // Fallback
    res.status(401).json({ message: "Authentication failed." });
  } catch (error: any) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const refreshTokenValue = req.cookies?.refreshToken || req.body?.refreshToken;

    if (refreshTokenValue) {
      await RefreshToken.updateOne({ token: refreshTokenValue }, { isRevoked: true });
    }

    clearRefreshTokenCookie(res);

    res.json({ message: "Logged out successfully" });
  } catch (error: any) {
    next(error);
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select("-passwordHash");
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    res.json({ user });
  } catch (error: any) {
    next(error);
  }
};

// ── Forgot Password ────────────────────────────────────────────────────────────
export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Zod middleware has already validated & parsed req.body
    const { email } = req.body;

    // Always return success to prevent user enumeration
    const successMessage = "If an account with that email exists, a password reset link has been sent.";

    const user = await User.findOne({ email });
    if (!user) {
      res.json({ message: successMessage });
      return;
    }

    // Generate a cryptographically secure reset token
    const rawToken = crypto.randomBytes(32).toString("hex");
    // Store the hashed version to prevent DB compromise → token reuse
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.set("resetPasswordToken", hashedToken);
    user.set("resetPasswordExpiry", new Date(Date.now() + 60 * 60 * 1000)); // 1 hour
    await user.save();

    // Non-blocking dispatch in background
    sendPasswordResetEmail(user.email, rawToken).catch((emailError) => {
      console.error("[Auth] Failed to dispatch password reset email:", emailError);
    });

    res.json({ message: successMessage });
  } catch (error: any) {
    next(error);
  }
};

// ── Reset Password ─────────────────────────────────────────────────────────────
export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Zod middleware has already validated & parsed req.body
    const { token, password } = req.body;

    // Hash the incoming token to compare with stored hashed version
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpiry");

    if (!user) {
      res.status(400).json({ message: "Invalid or expired reset token." });
      return;
    }

    // Update password
    user.passwordHash = await bcrypt.hash(password, 12);
    user.set("resetPasswordToken", undefined);
    user.set("resetPasswordExpiry", undefined);
    await user.save();

    // Revoke all existing refresh tokens for security (force re-login on all devices)
    await RefreshToken.updateMany({ userId: user._id }, { isRevoked: true });

    res.json({ message: "Password has been reset successfully. Please log in with your new password." });
  } catch (error: any) {
    next(error);
  }
};

export const verifyEmail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ message: "Verification token is required" });
      return;
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      verificationToken: hashedToken,
      verificationTokenExpiry: { $gt: new Date() }
    });

    if (!user) {
      res.status(400).json({ message: "Invalid or expired verification token" });
      return;
    }

    user.isVerified = true;
    user.set("verificationToken", undefined);
    user.set("verificationTokenExpiry", undefined);
    await user.save();

    const { accessToken } = await generateTokenPair(user._id.toString(), user.role, res);

    res.json({
      message: "Email verified successfully",
      token: accessToken,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        pointsBalance: user.pointsBalance,
        role: user.role,
        avatarUrl: user.avatarUrl,
        isVerified: user.isVerified,
        preferences: user.preferences,
        blockedUsers: user.blockedUsers,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

export const resendVerification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email } = req.body;
    const genericResponse = {
      message: "If an unverified account exists with that email address, a new verification link has been sent.",
    };

    if (!email) {
      res.status(400).json({ message: "Email is required." });
      return;
    }

    const user = await User.findOne({ email });
    if (!user || user.isVerified) {
      res.json(genericResponse);
      return;
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenHash = crypto.createHash("sha256").update(verificationToken).digest("hex");
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    user.verificationToken = verificationTokenHash;
    user.verificationTokenExpiry = verificationTokenExpiry;
    await user.save();

    // Non-blocking dispatch in background
    sendVerificationEmail(user.email, verificationToken).catch((emailError) => {
      console.error("[Auth] Failed to send verification email:", emailError);
    });

    res.json(genericResponse);
  } catch (error: any) {
    next(error);
  }
};

