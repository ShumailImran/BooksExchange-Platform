import { Request, Response, NextFunction } from "express";

/**
 * Centralized Global Error Handler
 *
 * Hardened to prevent internal information leakage (no stack traces, no raw driver errors,
 * no collection/index/schema names sent to client), while preserving full error context in server logs.
 */
export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Always log full error details server-side for troubleshooting and audit trails
  console.error("[Server Error]", err);

  // 1. Multer file upload errors
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({ message: "File size too large. Maximum size is 1MB." });
      return;
    }
    if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
      res.status(400).json({ message: "Too many files uploaded. Maximum is 5 images." });
      return;
    }
    res.status(400).json({ message: "File upload validation error." });
    return;
  }

  // 2. Custom file filter errors from Multer
  if (err.code === "INVALID_FILE_TYPE" || err.message?.includes("Only image files") || err.message?.includes("Invalid file type")) {
    res.status(400).json({ message: err.message || "Invalid file type. Only JPEG, PNG, and WebP images are allowed." });
    return;
  }

  // 3. Mongoose CastError (e.g. malformed ObjectId in route param)
  if (err.name === "CastError") {
    res.status(400).json({ message: "Invalid resource ID format" });
    return;
  }

  // 4. Mongoose schema ValidationError
  if (err.name === "ValidationError") {
    res.status(400).json({ message: "Validation failed. Please check the submitted data." });
    return;
  }

  // 5. MongoDB duplicate key error (E11000 / E11001)
  if (err.code === 11000 || err.code === 11001) {
    res.status(409).json({ message: "An account or resource with these details already exists." });
    return;
  }

  // 6. Explicit client errors with known status (400-499)
  const status =
    typeof err.status === "number"
      ? err.status
      : typeof err.statusCode === "number"
      ? err.statusCode
      : undefined;

  if (status && status >= 400 && status < 500) {
    // Sanitize message to prevent leaking internal driver phrases, embedded ObjectIds, or schema/collection names
    const isInternalMessage =
      typeof err.message === "string" &&
      /(?:mongo|mongoose|casterror|e11000|stack|collection|[0-9a-fA-F]{24})/i.test(err.message);
    const safeMessage =
      !isInternalMessage && err.message ? err.message : "Request failed";
    res.status(status).json({ message: safeMessage });
    return;
  }

  // 7. Generic 500 Internal Server Error — fail-safe environment check
  const isDev = process.env.NODE_ENV === "development";
  let message = "Internal server error";
  if (isDev && err.message) {
    // Scrub sensitive credentials or connection secrets even in local development
    message = err.message.replace(/([a-zA-Z0-9_-]*(?:key|secret|password|token)[a-zA-Z0-9_-]*=)[^\s&]+/gi, "$1[REDACTED]");
  }
  res.status(500).json({ message });
};
