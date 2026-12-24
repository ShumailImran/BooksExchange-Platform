import { Router } from "express";
import * as authController from "../controllers/authController";
import { requireAuth } from "../middlewares/auth";
import { authLimiter } from "../middlewares/rateLimiters";
import { validate } from "../validators/validate";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/authSchemas";

const router = Router();

// POST /api/auth/register (rate-limited, validated)
router.post("/register", authLimiter, validate(registerSchema), authController.register);

// POST /api/auth/login (rate-limited, validated)
router.post("/login", authLimiter, validate(loginSchema), authController.login);

// POST /api/auth/forgot-password (rate-limited, validated)
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), authController.forgotPassword);

// POST /api/auth/reset-password (rate-limited, validated)
router.post("/reset-password", authLimiter, validate(resetPasswordSchema), authController.resetPassword);

// POST /api/auth/refresh (token rotation)
router.post("/refresh", authController.refresh);

// POST /api/auth/logout (token revocation)
router.post("/logout", authController.logout);

// GET /api/auth/me
router.get("/me", requireAuth, authController.getMe);

// POST /api/auth/verify-email
router.post("/verify-email", authController.verifyEmail);

// POST /api/auth/resend-verification (rate-limited)
router.post("/resend-verification", authLimiter, authController.resendVerification);

export default router;
