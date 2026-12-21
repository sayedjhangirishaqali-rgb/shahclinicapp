import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { CustomerAuth } from "../../../lib/models";
import { getCustomerEmail } from "../../../lib/customerAuth";

/** Update customer interests (future purchase preferences) and future note. */
export async function PUT(request) {
  const email = await getCustomerEmail();
  if (!email) return NextResponse.json({ ok: false, error: "Please login first." }, { status: 401 });
  try {
    const body = await request.json().catch(() => ({}));
    const rawInterests = Array.isArray(body.interests) ? body.interests : [];
    const interests = [...new Set(rawInterests.map((s) => String(s || "").trim()).filter(Boolean))].slice(0, 30);
    const futureNotes = String(body.futureNotes || "").trim().slice(0, 500);

    await connectDB();
    await CustomerAuth.updateOne({ email }, { $set: { interests, futureNotes } });
    return NextResponse.json({ ok: true, interests, futureNotes, message: "Interests saved." });
  } catch (err) {
    console.error("customer/interests error:", err?.message || err);
    return NextResponse.json({ ok: false, error: "Could not save interests." }, { status: 500 });
  }
}
