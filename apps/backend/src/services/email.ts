import nodemailer, { Transporter } from "nodemailer";
import { ENV } from "../config/env";

let transporter: Transporter | null = null;

/**
 * Returns a singleton Nodemailer transporter configured via environment variables.
 * Returns null if SMTP configuration is incomplete.
 */
export function getTransporter(): Transporter | null {
  if (transporter) return transporter;

  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass } = ENV;
  const port = Number(ENV.SMTP_PORT) || 587;

  if (!host || !user || !pass) return null;

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // 587 uses STARTTLS, so secure must be false
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 5_000,
    socketTimeout: 15_000,
  });
  return transporter;
}

/**
 * Parses "Display Name <email@example.com>" or "email@example.com" into Brevo's { name, email } format.
 */
function parseSender(fromStr: string): { name: string; email: string } {
  const match = fromStr.match(/^(?:"?([^"]*)"?\s)?<?([^\s<>]+@[^\s<>]+)>?$/);
  if (match) {
    return {
      name: match[1]?.trim() || "BooksExchange",
      email: match[2].trim(),
    };
  }
  return {
    name: "BooksExchange",
    email: fromStr.replace(/[<>"]/g, "").trim(),
  };
}

interface SimpleEmailOptions {
  title: string;
  heading: string;
  message: string;
  ctaText: string;
  ctaLink: string;
  expiryNote: string;
}

/**
 * Minimal, clean email template matching BooksExchange's colors:
 * Paper: #E9E2D0 / #F1EBDC, Line: #C9BC9C, Ink: #262A22, Oxblood: #A6362A.
 */
function renderEmailLayout(options: SimpleEmailOptions): string {
  const { title, heading, message, ctaText, ctaLink, expiryNote } = options;

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body style="margin: 0; padding: 36px 16px; background-color: #E9E2D0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #262A22;">
    <div style="max-width: 460px; margin: 0 auto; background-color: #F1EBDC; border: 1px solid #C9BC9C; border-radius: 4px; padding: 28px 24px;">
      
      <!-- Brand Header -->
      <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 20px; font-weight: bold; color: #262A22; padding-bottom: 14px; margin-bottom: 20px; border-bottom: 1px solid #C9BC9C;">
        BooksExchange
      </div>

      <!-- Heading -->
      <h1 style="font-family: Georgia, 'Times New Roman', serif; font-size: 20px; font-weight: 600; color: #262A22; margin: 0 0 12px 0;">
        ${heading}
      </h1>

      <!-- Message -->
      <p style="font-size: 14px; line-height: 1.6; color: #565B4C; margin: 0 0 22px 0;">
        ${message}
      </p>

      <!-- CTA Button -->
      <div style="margin: 0 0 22px 0;">
        <a href="${ctaLink}" target="_blank" style="display: inline-block; background-color: #A6362A; color: #FFFFFF; font-size: 14px; font-weight: 600; text-decoration: none; padding: 11px 22px; border-radius: 3px;">
          ${ctaText}
        </a>
      </div>

      <!-- Fallback URL -->
      <p style="font-size: 12px; color: #828876; margin: 0 0 6px 0;">
        Or paste this link into your browser:
      </p>
      <p style="font-family: 'Courier New', Courier, monospace; font-size: 12px; word-break: break-all; margin: 0 0 22px 0; background-color: #E9E2D0; padding: 8px 10px; border: 1px solid #C9BC9C; border-radius: 2px;">
        <a href="${ctaLink}" style="color: #A6362A; text-decoration: underline;">${ctaLink}</a>
      </p>

      <!-- Footer Note -->
      <div style="border-top: 1px solid #C9BC9C; padding-top: 14px; font-size: 12px; color: #828876; line-height: 1.5;">
        <p style="margin: 0 0 3px 0;">${expiryNote}</p>
        <p style="margin: 0;">If you didn't request this email, you can safely ignore it.</p>
      </div>

    </div>
  </body>
</html>`;
}

interface DispatchEmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Dispatches an email using Brevo HTTPS REST API (port 443, cloud-friendly) if BREVO_API_KEY is configured.
 * Otherwise falls back to Nodemailer SMTP, or dev console output.
 */
async function dispatchEmail(options: DispatchEmailOptions): Promise<void> {
  const { to, subject, text, html } = options;
  const fromAddress = ENV.EMAIL_FROM || '"BooksExchange" <noreply@booksexchange.com>';

  // 1. Primary Cloud Path: Brevo HTTPS REST API (Port 443 — immune to Render/cloud SMTP port blocks)
  if (ENV.BREVO_API_KEY) {
    const sender = parseSender(fromAddress);
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": ENV.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender,
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`[Brevo API Error ${response.status}] ${JSON.stringify(errorData)}`);
    }
    return;
  }

  // 2. Secondary Path: Nodemailer SMTP
  const mailer = getTransporter();
  if (mailer) {
    await mailer.sendMail({
      from: fromAddress,
      to,
      subject,
      text,
      html,
    });
    return;
  }

  // 3. Fallback: Local Development Console Logger
  if (ENV.NODE_ENV === "production") {
    throw new Error("[Email] Neither BREVO_API_KEY nor SMTP credentials are configured in production environment.");
  }

  console.log("==================================================");
  console.log(`[EMAIL DISPATCH - CONSOLE DEV] To: ${to}`);
  console.log(`[EMAIL DISPATCH] Subject: ${subject}`);
  console.log(`[EMAIL DISPATCH] Content:\n${text}`);
  console.log("==================================================");
}

/**
 * Sends an account email verification message.
 */
export const sendVerificationEmail = async (
  email: string,
  token: string
): Promise<void> => {
  const origin = ENV.PRIMARY_CLIENT_ORIGIN;
  const verifyLink = `${origin}/verify-email?token=${encodeURIComponent(token)}`;

  await dispatchEmail({
    to: email,
    subject: "Verify your BooksExchange account",
    text: `Welcome to BooksExchange!\n\nPlease verify your email address by clicking the link below:\n\n${verifyLink}\n\nThis link is valid for 24 hours.\n\nIf you did not create this account, you can safely ignore this email.`,
    html: renderEmailLayout({
      title: "Verify your BooksExchange account",
      heading: "Verify your email address",
      message: "Thanks for joining BooksExchange! Please click the button below to verify your email address and activate your account.",
      ctaText: "Verify Email",
      ctaLink: verifyLink,
      expiryNote: "This link will expire in 24 hours.",
    }),
  });
};

/**
 * Sends a password reset email.
 */
export const sendPasswordResetEmail = async (
  email: string,
  token: string
): Promise<void> => {
  const origin = ENV.PRIMARY_CLIENT_ORIGIN;
  const resetLink = `${origin}/reset-password/${encodeURIComponent(token)}`;

  await dispatchEmail({
    to: email,
    subject: "Reset your BooksExchange password",
    text: `BooksExchange Password Reset Request\n\nClick the link below to choose a new password:\n\n${resetLink}\n\nThis link is valid for 1 hour.\n\nIf you did not request a password reset, you can safely ignore this email.`,
    html: renderEmailLayout({
      title: "Reset your BooksExchange password",
      heading: "Reset your password",
      message: "We received a request to reset your password. Click the button below to choose a new password for your account.",
      ctaText: "Reset Password",
      ctaLink: resetLink,
      expiryNote: "This link will expire in 1 hour.",
    }),
  });
};
