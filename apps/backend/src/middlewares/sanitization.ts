import { Request, Response, NextFunction } from "express";
import mongoSanitize from "express-mongo-sanitize";
import DOMPurify from "isomorphic-dompurify";

// Middleware to strip NoSQL injection operators ($ and .)
export const mongoSanitizer = mongoSanitize();

// Recursive HTML/script sanitization for strings in object payloads
function sanitizeValue(value: any): any {
  if (typeof value === "string") {
    return DOMPurify.sanitize(value).trim();
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value !== null && typeof value === "object") {
    const sanitized: Record<string, any> = {};
    for (const key of Object.keys(value)) {
      // Don't sanitize passwords or binary buffers
      if (key.toLowerCase().includes("password") || key.toLowerCase().includes("hash")) {
        sanitized[key] = value[key];
      } else {
        sanitized[key] = sanitizeValue(value[key]);
      }
    }
    return sanitized;
  }
  return value;
}

export const xssSanitizer = (req: Request, res: Response, next: NextFunction): void => {
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  if (req.params) {
    req.params = sanitizeValue(req.params);
  }
  next();
};
