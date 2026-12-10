import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE, isValidToken } from "../../../lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const authed = isValidToken(cookieStore.get(AUTH_COOKIE)?.value);
  return NextResponse.json({ authed });
}
