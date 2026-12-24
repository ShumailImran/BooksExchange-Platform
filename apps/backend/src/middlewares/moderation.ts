import { Request, Response, NextFunction } from "express";

const BLOCKED_PATTERNS = [/\b(spam|scam)\b/i];

export function moderateContent(req: Request, res: Response, next: NextFunction): void {
  const body = JSON.stringify(req.body);
  const flagged = BLOCKED_PATTERNS.some((re) => re.test(body));
  if (flagged) { res.status(400).json({ message: "Content flagged by moderation filter" }); return; }
  next();
}

