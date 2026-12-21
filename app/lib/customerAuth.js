import crypto from "node:crypto";
import { cookies } from "next/headers";

/**
 * Customer session helpers (separate from admin auth).
 * Uses a signed cookie `shah_customer_auth` = base64(email).hmac(email).
 * The OTP verify route sets this cookie after a successful OTP check.
 */
export const CUSTOMER_COOKIE = "shah_customer_auth";

const SECRET = process.env.DASHBOARD_AUTH_SECRET || "shah-clinic-customer-dev-secret";

const sign = (email) => crypto.createHmac("sha256", SECRET).update(`customer:${email}`).digest("hex");

export function makeCustomerToken(email) {
  const e = Buffer.from(String(email).toLowerCase()).toString("base64url");
  return `${e}.${sign(String(email).toLowerCase())}`;
}

export function readCustomerEmailFromToken(token) {
  if (!token || typeof token !== "string") return null;
  const [e, sig] = token.split(".");
  if (!e || !sig) return null;
  try {
    const email = Buffer.from(e, "base64url").toString("utf8").toLowerCase();
    const expected = Buffer.from(sign(email));
    const given = Buffer.from(sig);
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
    return email;
  } catch {
    return null;
  }
}

export function customerCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  };
}

/** Read the logged-in customer's email from the request cookies (server-side). */
export async function getCustomerEmail() {
  const cookieStore = await cookies();
  return readCustomerEmailFromToken(cookieStore.get(CUSTOMER_COOKIE)?.value);
}
