import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { CustomerAuth, OtpCode } from "../../../lib/models";
import { sendOtpEmail } from "../../../lib/mailer";

const hashCode = (email, code) =>
  crypto.createHmac("sha256", process.env.DASHBOARD_AUTH_SECRET || "shah-clinic-otp-dev-secret").update(`${email}:${code}`).digest("hex");

const RESEND_COOLDOWN_SEC = 30;
const OTP_TTL_MIN = 10;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
    }

    await connectDB();

    // Rate-limit: allow a new OTP once every 30 seconds
    const recent = await OtpCode.findOne({ email }).sort({ createdAt: -1 });
    if (recent && !recent.used && Date.now() - recent.createdAt.getTime() < RESEND_COOLDOWN_SEC * 1000) {
      const wait = Math.ceil((RESEND_COOLDOWN_SEC * 1000 - (Date.now() - recent.createdAt.getTime())) / 1000);
      return NextResponse.json({ ok: false, error: `Please wait ${wait}s before requesting a new code.`, wait }, { status: 429 });
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + OTP_TTL_MIN * 60 * 1000);

    // Invalidate any previous OTPs for this email
    await OtpCode.updateMany({ email, used: false }, { $set: { used: true } });
    await OtpCode.create({ email, codeHash: hashCode(email, code), expiresAt });

    try {
      await sendOtpEmail(email, code);
    } catch (mailErr) {
      console.error("OTP email failed:", mailErr?.message || mailErr);
      return NextResponse.json(
        { ok: false, error: "Could not send email right now. Please try again later." },
        { status: 502 }
      );
    }

    // Remember the customer record (verified=false until they confirm)
    await CustomerAuth.findOneAndUpdate(
      { email },
      { $setOnInsert: { email, name, verified: false }, $set: { lastOtpSentAt: new Date(), ...(name ? { name } : {}) } },
      { upsert: true }
    );

    return NextResponse.json({ ok: true, message: `OTP sent to ${email}. Valid for ${OTP_TTL_MIN} minutes.` });
  } catch (err) {
    console.error("otp/send error:", err?.message || err);
    const msg = /MONGODB_URI|ECONNREFUSED|authentication failed/i.test(err?.message || "")
      ? "Database connection failed. Please check MongoDB configuration."
      : err?.message || "Something went wrong.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
