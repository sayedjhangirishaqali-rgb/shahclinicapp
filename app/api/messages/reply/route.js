import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { Message } from "../../../lib/models";
import { AUTH_COOKIE, isValidToken } from "../../../lib/auth";
import { sendReplyEmail } from "../../../lib/mailer";

async function requireAdmin() {
  const cookieStore = await cookies();
  return isValidToken(cookieStore.get(AUTH_COOKIE)?.value);
}

/** Reply to a customer message — emails the customer and stores the reply. */
export async function POST(request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id, reply } = await request.json();
    const text = String(reply || "").trim();
    if (!id) return NextResponse.json({ ok: false, error: "Message id is required." }, { status: 400 });
    if (text.length < 2) return NextResponse.json({ ok: false, error: "Please write a reply first." }, { status: 400 });

    await connectDB();
    const doc = await Message.findById(id);
    if (!doc) return NextResponse.json({ ok: false, error: "Message not found." }, { status: 404 });

    try {
      await sendReplyEmail(doc.email, doc.name, doc.message, text);
    } catch (mailErr) {
      console.error("Reply email failed:", mailErr?.message || mailErr);
      return NextResponse.json(
        { ok: false, error: "Reply could not be emailed (email not configured). Please check EMAIL_USER / EMAIL_PASS." },
        { status: 502 }
      );
    }

    doc.reply = text;
    doc.repliedAt = new Date();
    doc.status = "replied";
    await doc.save();

    return NextResponse.json({ ok: true, message: `Reply sent to ${doc.email}.` });
  } catch (err) {
    console.error("messages/reply error:", err?.message || err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not send reply." }, { status: 500 });
  }
}
