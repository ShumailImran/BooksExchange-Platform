import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env";
import { User } from "../models/User";

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    res.status(401).json({ message: "No token provided" });
    return;
  }
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as { userId: string; role: string };
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

export async function requireModerator(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  if ((req.userRole !== "moderator" && req.userRole !== "admin") || !req.userId) {
    res.status(403).json({ message: "Moderator access required" });
    return;
  }
  try {
    // Real-time DB lookup ensures immediate revocation if role was demoted or user banned
    const user = await User.findById(req.userId).select("role isBanned");
    if (!user || (user.role !== "moderator" && user.role !== "admin") || user.isBanned) {
      res.status(403).json({ message: "Moderator privileges revoked or account suspended." });
      return;
    }
    next();
  } catch {
    res.status(500).json({ message: "Error verifying moderator credentials" });
  }
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  if (req.userRole !== "admin" || !req.userId) {
    res.status(403).json({ message: "Admin access required" });
    return;
  }
  try {
    // Real-time DB lookup ensures immediate revocation if role was demoted or user banned
    const user = await User.findById(req.userId).select("role isBanned");
    if (!user || user.role !== "admin" || user.isBanned) {
      res.status(403).json({ message: "Administrative privileges revoked or account suspended." });
      return;
    }
    next();
  } catch {
    res.status(500).json({ message: "Error verifying administrative credentials" });
  }
}

