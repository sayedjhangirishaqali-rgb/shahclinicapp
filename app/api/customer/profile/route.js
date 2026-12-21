import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { CustomerAuth } from "../../../lib/models";
import { getCustomerEmail } from "../../../lib/customerAuth";

/** Update customer profile (name, phone) — optional, used after OTP login. */
export async function PUT(request) {
  const email = await getCustomerEmail();
  if (!email) return NextResponse.json({ ok: false, error: "Please login first." }, { status: 401 });
  try {
    const body = await request.json().catch(() => ({}));
    const name = String(body.name || "").trim().slice(0, 80);
    const phone = String(body.phone || "").trim().slice(0, 30);
    await connectDB();
    const doc = await CustomerAuth.findOneAndUpdate(
      { email },
      { $set: { ...(name ? { name } : {}), ...(phone ? { phone } : {}) } },
      { new: true }
    );
    return NextResponse.json({ ok: true, customer: { email: doc.email, name: doc.name || "", phone: doc.phone || "" } });
  } catch (err) {
    console.error("customer/profile error:", err?.message || err);
    return NextResponse.json({ ok: false, error: "Could not update profile." }, { status: 500 });
  }
}
