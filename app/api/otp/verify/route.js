import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { CustomerAuth, OtpCode } from "../../../lib/models";
import { CUSTOMER_COOKIE, customerCookieOptions, makeCustomerToken } from "../../../lib/customerAuth";

const hashCode = (email, code) =>
  crypto.createHmac("sha256", process.env.DASHBOARD_AUTH_SECRET || "shah-clinic-otp-dev-secret").update(`${email}:${code}`).digest("hex");

const MAX_ATTEMPTS = 5;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();

    if (!email || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ ok: false, error: "Enter the 6-digit code sent to your email." }, { status: 400 });
    }

    await connectDB();

    const otp = await OtpCode.findOne({ email, used: false }).sort({ createdAt: -1 });
    if (!otp) {
      return NextResponse.json({ ok: false, error: "No active code found. Please request a new OTP." }, { status: 400 });
    }
    if (otp.expiresAt.getTime() < Date.now()) {
      otp.used = true;
      await otp.save();
      return NextResponse.json({ ok: false, error: "This code has expired. Please request a new OTP." }, { status: 400 });
    }
    if (otp.attempts >= MAX_ATTEMPTS) {
      otp.used = true;
      await otp.save();
      return NextResponse.json({ ok: false, error: "Too many wrong attempts. Please request a new OTP." }, { status: 429 });
    }

    if (otp.codeHash !== hashCode(email, code)) {
      otp.attempts += 1;
      await otp.save();
      return NextResponse.json({ ok: false, error: "Incorrect code. Please check and try again." }, { status: 400 });
    }

    otp.used = true;
    await otp.save();

    const customer = await CustomerAuth.findOneAndUpdate(
      { email },
      { $set: { verified: true, verifiedAt: new Date() }, $setOnInsert: { email, name: "" } },
      { upsert: true, new: true }
    );

    const response = NextResponse.json({
      ok: true,
      customer: { email: customer.email, name: customer.name || "", phone: customer.phone || "" },
      message: "Email verified successfully.",
    });
    // Set a signed customer session cookie so the OTP login works across pages.
    response.cookies.set(CUSTOMER_COOKIE, makeCustomerToken(customer.email), customerCookieOptions());
    return response;
  } catch (err) {
    console.error("otp/verify error:", err?.message || err);
    return NextResponse.json({ ok: false, error: err?.message || "Something went wrong." }, { status: 500 });
  }
}
