import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "../../lib/db";
import { Message } from "../../lib/models";
import { AUTH_COOKIE, isValidToken } from "../../lib/auth";

async function requireAdmin() {
  const cookieStore = await cookies();
  return isValidToken(cookieStore.get(AUTH_COOKIE)?.value);
}

/** List all customer messages (newest first) — admin only. */
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();
    const messages = await Message.find().sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({
      ok: true,
      messages: messages.map((m) => ({
        id: m._id.toString(),
        name: m.name,
        email: m.email,
        phone: m.phone,
        subject: m.subject,
        type: m.type,
        message: m.message,
        status: m.status,
        reply: m.reply,
        repliedAt: m.repliedAt,
        emailSent: m.emailSent,
        createdAt: m.createdAt,
      })),
    });
  } catch (err) {
    console.error("messages GET error:", err?.message || err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not load messages." }, { status: 500 });
  }
}

/** Delete a message — admin only. */
export async function DELETE(request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await request.json();
    if (!id) return NextResponse.json({ ok: false, error: "Message id is required." }, { status: 400 });
    await connectDB();
    await Message.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("messages DELETE error:", err?.message || err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not delete message." }, { status: 500 });
  }
}
