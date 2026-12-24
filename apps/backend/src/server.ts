import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db";
import { mongoSanitizer, xssSanitizer } from "./middlewares/sanitization";
import { globalLimiter } from "./middlewares/rateLimiters";
import { getRefreshTokenCookieOptions } from "./config/cookies";
import { errorHandler } from "./middlewares/errorHandler";
import { initSocket } from "./services/socket";

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

// Trust the first reverse proxy (Render, Railway, etc.) so that req.ip,
// req.secure, and rate-limiter IP bucketing work correctly behind HTTPS termination.
app.set("trust proxy", 1);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", uptime: process.uptime(), ts: new Date().toISOString() });
});

// Parse allowed origins from environment (supporting comma-separated origins and trailing slash tolerance)
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

const isOriginAllowed = (origin?: string): boolean => {
  if (!origin) return true;
  const clean = origin.replace(/\/$/, "");
  return allowedOrigins.includes(clean) || allowedOrigins.includes(origin);
};

// Validate cookie configuration early — SameSite=None requires Secure=true (HTTPS)
const cookieOpts = getRefreshTokenCookieOptions();
if (cookieOpts.sameSite === "none" && !cookieOpts.secure) {
  console.error(
    "[FATAL] SameSite=None requires Secure=true (HTTPS). " +
    "Set COOKIE_SECURE=true or change COOKIE_SAME_SITE. Exiting."
  );
  process.exit(1);
}

// Socket.io setup & lifecycle
initSocket(httpServer);
export { io } from "./services/socket";

// Security & Parsing Middleware
app.use(helmet({ contentSecurityPolicy: false })); // Helmet security headers
app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked for origin: ${origin}`));
      }
    },
    credentials: true,
  })
);
app.use(cookieParser());

// Mount raw payment webhook route BEFORE express.json() and BEFORE rate limiting
// (Stripe sends webhooks in bursts and authenticates via cryptographic signature)
import paymentRoutes from "./routes/payments";
app.use("/api/payments", paymentRoutes);

// Apply global rate limiting to all standard API endpoints
app.use("/api", globalLimiter);

app.use(express.json({ limit: "10mb" }));
app.use(mongoSanitizer);
app.use(xssSanitizer);

// API Routes
import authRoutes from "./routes/auth";
import bookRoutes from "./routes/books";
import userRoutes from "./routes/users";
import exchangeRoutes from "./routes/exchangePoints";
import forumRoutes from "./routes/forum";
import chatRoutes from "./routes/chat";
import disputeRoutes from "./routes/disputes";
import uploadRoutes from "./routes/upload";
import exchangesRoutes from "./routes/exchanges";
import notificationsRoutes from "./routes/notifications";
import adminRoutes from "./routes/admin";

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/users", userRoutes);
app.use("/api/exchange-points", exchangeRoutes);
app.use("/api/forum", forumRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/disputes", disputeRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/exchanges", exchangesRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/admin", adminRoutes);

// Centralized global error handler
app.use(errorHandler);


// Bootstrap
const PORT = process.env.PORT || 4000;
connectDB().then(() => {
  httpServer.listen(PORT, () => console.log(`[Server] Running on http://localhost:${PORT}`));
});

// Graceful process shutdown handling for containers & cloud platforms
const handleGracefulShutdown = async (signal: string) => {
  console.log(`[Server] Received ${signal}. Starting graceful shutdown...`);
  httpServer.close(async () => {
    console.log("[Server] HTTP and WebSocket listeners closed.");
    try {
      const mongoose = await import("mongoose");
      await mongoose.disconnect();
      console.log("[MongoDB] Database connection cleanly closed.");
      process.exit(0);
    } catch (err) {
      console.error("[Server] Error disconnecting from MongoDB:", err);
      process.exit(1);
    }
  });

  // Force close if cleanup takes longer than 10 seconds
  setTimeout(() => {
    console.error("[Server] Graceful shutdown timeout exceeded. Forcefully exiting.");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", () => handleGracefulShutdown("SIGTERM"));
process.on("SIGINT", () => handleGracefulShutdown("SIGINT"));

