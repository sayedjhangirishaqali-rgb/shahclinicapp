import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { CustomerAuth } from "../../../lib/models";
import { getCustomerEmail } from "../../../lib/customerAuth";

/** Logged-in customer profile, purchase history, interests. */
export async function GET() {
  const email = await getCustomerEmail();
  if (!email) {
    // Not logged in is a normal state — return 200 so the browser console stays clean.
    return NextResponse.json({ ok: false, authed: false });
  }
  try {
    await connectDB();
    const doc = await CustomerAuth.findOne({ email }).lean();
    if (!doc || !doc.verified) {
      return NextResponse.json({ ok: false, authed: false });
    }
    return NextResponse.json({
      ok: true,
      authed: true,
      customer: {
        email: doc.email,
        name: doc.name || "",
        phone: doc.phone || "",
        purchases: (doc.purchases || []).map((p) => ({
          id: p._id?.toString() || "",
          item: p.item,
          qty: p.qty,
          price: p.price,
          date: p.date,
          note: p.note,
        })),
        interests: doc.interests || [],
        futureNotes: doc.futureNotes || "",
      },
    });
  } catch (err) {
    console.error("customer/me error:", err?.message || err);
    return NextResponse.json({ ok: false, authed: false, error: "Could not load account." });
  }
}
