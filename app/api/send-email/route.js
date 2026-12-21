import { NextResponse } from "next/server";
import { connectDB } from "../../lib/db";
import { CustomerAuth, Message } from "../../lib/models";
import { sendAdminNotificationEmail } from "../../lib/mailer";

/**
 * Customer "Send message to admin" endpoint.
 * 1. Requires the customer's email to be verified (CustomerAuth.verified).
 * 2. Saves the message to MongoDB.
 * 3. Emails the admin so they can reply from the dashboard.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const subject = String(body.subject || "General Enquiry").trim();
    const type = String(body.type || "other").trim();
    const message = String(body.message || "").trim();

    if (!name) return NextResponse.json({ ok: false, error: "Name is required." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
    }
    if (message.length < 5) {
      return NextResponse.json({ ok: false, error: "Message is too short." }, { status: 400 });
    }

    await connectDB();

    const auth = await CustomerAuth.findOne({ email });
    if (!auth || !auth.verified) {
      return NextResponse.json(
        { ok: false, error: "Please verify your email with OTP before sending a message." },
        { status: 403 }
      );
    }

    const doc = await Message.create({
      name,
      email,
      phone,
      subject,
      type,
      message,
      status: "new",
    });

    let emailSent = false;
    try {
      await sendAdminNotificationEmail({ name, email, phone, subject, type, message });
      emailSent = true;
      doc.emailSent = true;
      await doc.save();
    } catch (mailErr) {
      // Message is saved; email delivery failed (e.g. EMAIL_USER not configured).
      console.error("Admin notification email failed:", mailErr?.message || mailErr);
    }

    return NextResponse.json({
      ok: true,
      messageId: doc._id.toString(),
      emailSent,
      note: emailSent
        ? "Message sent to the clinic. You will receive a reply by email."
        : "Message saved. Clinic email is not configured yet, but your message was recorded.",
    });
  } catch (err) {
    console.error("send-email error:", err?.message || err);
    return NextResponse.json({ ok: false, error: err?.message || "Something went wrong." }, { status: 500 });
  }
}
