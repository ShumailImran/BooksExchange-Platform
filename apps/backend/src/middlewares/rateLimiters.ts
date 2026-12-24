import rateLimit from "express-rate-limit";

// Global API rate limit — relaxed for development and standard client browsing
const isDev = process.env.NODE_ENV !== "production";

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 2000 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests from this IP, please try again after 15 minutes." },
});

// Strict Rate limit for Auth endpoints (login, register) - 10 req per 15 min in prod, relaxed in dev
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login/registration attempts. Please try again after 15 minutes." },
});

// Sensitive payment rate limit - 10 req per 15 min
export const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Payment rate limit exceeded. Please wait before attempting another transaction." },
});

// Rate limit for Book creation - 10 listings per 15 min per authenticated user to prevent point farming
export const bookCreationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: any) => req.userId || req.ip || "anonymous",
  validate: { keyGeneratorIpFallback: false },
  message: { message: "Listing creation rate limit exceeded. You can list up to 10 books every 15 minutes." },
});

