import dotenv from "dotenv";
dotenv.config();

const clientOriginRaw = process.env.CLIENT_ORIGIN || "http://localhost:3000";
const primaryOrigin = clientOriginRaw.split(",")[0].trim().replace(/\/$/, "");

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 4000,
  MONGO_URI: process.env.MONGO_URI || "",
  JWT_SECRET: process.env.JWT_SECRET || "changeme",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  CLIENT_ORIGIN: clientOriginRaw,
  PRIMARY_CLIENT_ORIGIN: primaryOrigin,
  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || "",
  COOKIE_SAME_SITE: process.env.COOKIE_SAME_SITE || "",
  COOKIE_SECURE: process.env.COOKIE_SECURE || "",
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  BREVO_API_KEY: process.env.BREVO_API_KEY || "",
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  SMTP_SECURE: process.env.SMTP_SECURE || "false",
  EMAIL_FROM: process.env.EMAIL_FROM || "",
};