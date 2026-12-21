import { NextResponse } from "next/server";
import { CUSTOMER_COOKIE } from "../../../lib/customerAuth";

/** Clear the customer session cookie. */
export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CUSTOMER_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
