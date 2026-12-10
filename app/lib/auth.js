import crypto from "node:crypto";

/**
 * Server-only dashboard authentication helpers.
 * Never import this file from a Client Component — credentials live here only.
 * Override via env vars in production: DASHBOARD_ADMIN_EMAIL,
 * DASHBOARD_ADMIN_PASSWORD, DASHBOARD_AUTH_SECRET.
 */
const ADMIN_EMAIL = (process.env.DASHBOARD_ADMIN_EMAIL || "sayedjhangirishaqali@gmail.com").toLowerCase();
const ADMIN_PASSWORD = process.env.DASHBOARD_ADMIN_PASSWORD || "3265";
const SECRET = process.env.DASHBOARD_AUTH_SECRET || "shah-clinic-dashboard-dev-secret-change-in-production";

export const AUTH_COOKIE = "shah_admin_auth";

export function checkCredentials(email, password) {
  if (typeof email !== "string" || typeof password !== "string") return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD;
}

export function makeToken() {
  return crypto.createHmac("sha256", SECRET).update(ADMIN_EMAIL).digest("hex");
}

export function isValidToken(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const expected = Buffer.from(makeToken());
    const given = Buffer.from(value);
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  } catch {
    return false;
  }
}
