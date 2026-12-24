import { Response, CookieOptions } from "express";

const REFRESH_TOKEN_EXPIRY_DAYS = 7;

// Resolve symmetric refresh token cookie options for both setting and clearing.
// NOTE: We read process.env directly here (not ENV.*) because env.ts maps
// undefined → "" which would break the `!== undefined` detection for COOKIE_SECURE
// and could mask the falsy-fallback for COOKIE_SAME_SITE.
export const getRefreshTokenCookieOptions = (): CookieOptions => {
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = (process.env.COOKIE_SAME_SITE as "none" | "lax" | "strict") || "lax";
  const secure = process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === "true"
    : isProd;

  const options: CookieOptions = {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
  };

  if (process.env.COOKIE_DOMAIN) {
    options.domain = process.env.COOKIE_DOMAIN;
  }

  return options;
};

// Helper to set httpOnly refresh token cookie
export const setRefreshTokenCookie = (res: Response, tokenValue: string, expiresAt: Date) => {
  res.cookie("refreshToken", tokenValue, {
    ...getRefreshTokenCookieOptions(),
    expires: expiresAt,
  });
};

// Helper to clear httpOnly refresh token cookie symmetrically
export const clearRefreshTokenCookie = (res: Response) => {
  res.clearCookie("refreshToken", getRefreshTokenCookieOptions());
};

export { REFRESH_TOKEN_EXPIRY_DAYS };
