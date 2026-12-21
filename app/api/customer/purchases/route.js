import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { CustomerAuth } from "../../../lib/models";
import { getCustomerEmail } from "../../../lib/customerAuth";

/** Add a purchase record to the customer's history. */
export async function POST(request) {
  const email = await getCustomerEmail();
  if (!email) return NextResponse.json({ ok: false, error: "Please login first." }, { status: 401 });
  try {
    const body = await request.json().catch(() => ({}));
    const item = String(body.item || "").trim();
    const qty = Math.max(Number(body.qty || 1), 1);
    const price = Math.max(Number(body.price || 0), 0);
    const date = String(body.date || "").trim();
    const note = String(body.note || "").trim().slice(0, 300);

    if (!item) return NextResponse.json({ ok: false, error: "Product / medicine name is required." }, { status: 400 });
    if (!date) return NextResponse.json({ ok: false, error: "Purchase date is required." }, { status: 400 });

    await connectDB();
    const doc = await CustomerAuth.findOneAndUpdate(
      { email },
      { $push: { purchases: { item, qty, price, date, note, source: "customer" } } },
      { new: true }
    );
    if (!doc) return NextResponse.json({ ok: false, error: "Account not found." }, { status: 404 });

    const last = doc.purchases[doc.purchases.length - 1];
    return NextResponse.json({
      ok: true,
      purchase: { id: last._id.toString(), item: last.item, qty: last.qty, price: last.price, date: last.date, note: last.note },
    });
  } catch (err) {
    console.error("customer/purchases POST error:", err?.message || err);
    return NextResponse.json({ ok: false, error: "Could not save purchase." }, { status: 500 });
  }
}

/** Delete a purchase from history by id. */
export async function DELETE(request) {
  const email = await getCustomerEmail();
  if (!email) return NextResponse.json({ ok: false, error: "Please login first." }, { status: 401 });
  try {
    const { id } = await request.json();
    if (!id) return NextResponse.json({ ok: false, error: "Purchase id is required." }, { status: 400 });
    await connectDB();
    await CustomerAuth.updateOne({ email }, { $pull: { purchases: { _id: id } } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("customer/purchases DELETE error:", err?.message || err);
    return NextResponse.json({ ok: false, error: "Could not delete purchase." }, { status: 500 });
  }
}
