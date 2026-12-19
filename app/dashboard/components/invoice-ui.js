"use client";

import { useState } from "react";
import Icon from "../../components/Icons";
import { site } from "../../components/site";
import { toastSuccess } from "../../components/swal";
import { formatDate, money, useStore } from "./store";
import { Field, FormErr, Modal, PrimaryBtn, inputCls } from "./ui";

export const paymentMethods = ["Cash", "JazzCash", "Easypaisa", "Card", "Bank Transfer"];
export const todayISO = () => new Date().toISOString().split("T")[0];

/* ---------------- Record Payment (pay an unpaid bill later) ---------------- */
export function PaymentModal({ collection, invoice, partyLabel, onClose, onDone }) {
  const { recordPayment } = useStore();
  const [amount, setAmount] = useState(invoice.due || "");
  const [method, setMethod] = useState("Cash");
  const [date, setDate] = useState(() => todayISO());
  const [err, setErr] = useState("");

  const total = invoice.total ?? invoice.amount ?? 0;

  const submit = (e) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return setErr("Enter a valid amount.");
    if (amt > invoice.due) return setErr(`Amount cannot be more than the due balance (${money(invoice.due)}).`);
    if (!date) return setErr("Pick the payment date.");
    recordPayment(collection, invoice.id, amt, method, date);
    toastSuccess("Payment recorded", `${money(amt)} received against ${invoice.id} via ${method}.`);
    onDone?.(`Payment of ${money(amt)} recorded against ${invoice.id}.`);
    onClose();
  };

  return (
    <Modal title={`Record Payment — ${invoice.id}`} subtitle={`${partyLabel}: ${invoice.customerName || invoice.supplierName || invoice.patientName || ""}`} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="mb-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-slate-50 px-3 py-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-400">Bill total</p>
            <p className="mt-1 font-extrabold text-slate-900">{money(total)}</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 px-3 py-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-600">Paid</p>
            <p className="mt-1 font-extrabold text-emerald-700">{money(invoice.paid)}</p>
          </div>
          <div className="rounded-2xl bg-red-50 px-3 py-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-red-500">Due</p>
            <p className="mt-1 font-extrabold text-red-600">{money(invoice.due)}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`Amount received (max ${money(invoice.due)}) *`}>
            <input type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className={inputCls} autoFocus />
          </Field>
          <Field label="Payment date *">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Received via *">
            <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputCls}>
              {paymentMethods.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <div className="flex items-end pb-1">
            <button type="button" onClick={() => setAmount(invoice.due)} className="text-sm font-bold text-teal-700 hover:underline">
              Pay full due amount
            </button>
          </div>
        </div>
        <FormErr>{err}</FormErr>
        {(invoice.payments || []).length > 0 && (
          <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3.5">
            <p className="text-[12px] font-extrabold uppercase tracking-wide text-slate-400">Payments so far</p>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              {invoice.payments.map((p, i) => (
                <li key={i} className="flex justify-between">
                  <span>{formatDate(p.date)} · {p.method}</span>
                  <strong className="text-slate-800">{money(p.amount)}</strong>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </button>
          <PrimaryBtn type="submit">
            <Icon name="check" className="h-4 w-4" /> Record Payment
          </PrimaryBtn>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- Printable Bill / Invoice ---------------- */
export function BillModal({ kind, invoice, onClose }) {
  const isCharge = kind === "patientCharge";
  const titleWord = kind === "purchase" ? "Purchase Bill" : isCharge ? "Patient Bill" : "Sale Invoice";
  const partyName = invoice.customerName || invoice.supplierName || invoice.patientName || "—";
  const partyLabel = kind === "sale" ? "Billed to (Customer)" : kind === "purchase" ? "Supplier" : "Patient";
  const total = invoice.total ?? invoice.amount ?? 0;

  return (
    <Modal title={`${titleWord} ${invoice.id}`} subtitle="Customer copy — print or share" onClose={onClose} wide>
      <div className="print-bill overflow-hidden rounded-3xl border border-slate-200">
        {/* Letterhead */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-teal-800 to-emerald-600 px-6 py-5 text-white sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30">
              <Icon name="cross" className="h-6 w-6" />
            </span>
            <div className="leading-tight">
              <p className="text-lg font-extrabold">Shah Clinic <span className="font-semibold text-teal-200">&amp; Medical Store</span></p>
              <p className="text-xs text-teal-100/85">{site.address}, {site.city} · {site.phone}</p>
            </div>
          </div>
          <span className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-widest ring-1 ${invoice.status === "Paid" ? "bg-emerald-400/20 text-emerald-100 ring-emerald-300/40" : invoice.status === "Partial" ? "bg-amber-400/20 text-amber-100 ring-amber-300/40" : "bg-red-400/25 text-red-100 ring-red-300/40"}`}>
            {invoice.status}
          </span>
        </div>

        <div className="px-6 py-6 sm:px-8">
          <div className="flex flex-wrap justify-between gap-4 text-sm">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{partyLabel}</p>
              <p className="mt-1 text-base font-extrabold text-slate-900">{partyName}</p>
              {(invoice.customerId || invoice.supplierId || invoice.patientId) && (
                <p className="text-slate-500">ID: {invoice.customerId || invoice.supplierId || invoice.patientId}</p>
              )}
            </div>
            <div className="text-right">
              <p><span className="font-bold text-slate-500">Invoice:</span> <strong className="text-slate-900">{invoice.id}</strong></p>
              <p><span className="font-bold text-slate-500">Date:</span> {formatDate(invoice.date)}</p>
              {invoice.doctor && <p><span className="font-bold text-slate-500">Doctor:</span> {invoice.doctor}</p>}
            </div>
          </div>

          {/* Items */}
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3 font-extrabold">Description</th>
                  <th className="px-4 py-3 text-right font-extrabold">Qty</th>
                  <th className="px-4 py-3 text-right font-extrabold">Rate</th>
                  <th className="px-4 py-3 text-right font-extrabold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {isCharge ? (
                  <tr className="border-t border-slate-100">
                    <td className="px-4 py-3.5 font-semibold text-slate-800">{invoice.service}</td>
                    <td className="px-4 py-3.5 text-right">1</td>
                    <td className="px-4 py-3.5 text-right">{money(invoice.amount)}</td>
                    <td className="px-4 py-3.5 text-right font-bold">{money(invoice.amount)}</td>
                  </tr>
                ) : (
                  (invoice.items || []).map((it, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="px-4 py-3.5 font-semibold text-slate-800">{it.name}</td>
                      <td className="px-4 py-3.5 text-right">{it.qty}</td>
                      <td className="px-4 py-3.5 text-right">{money(it.price)}</td>
                      <td className="px-4 py-3.5 text-right font-bold">{money(it.qty * it.price)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-5 flex flex-col items-end">
            <div className="w-full max-w-xs space-y-1.5 text-sm">
              {!isCharge && (
                <>
                  <p className="flex justify-between text-slate-600"><span>Subtotal</span><span>{money(invoice.subtotal)}</span></p>
                  <p className="flex justify-between text-slate-600"><span>Discount</span><span>− {money(invoice.discount || 0)}</span></p>
                </>
              )}
              <p className="flex justify-between border-t border-dashed border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Total</span><span>{money(total)}</span>
              </p>
              <p className="flex justify-between text-emerald-700"><span>Paid ({invoice.method || "—"})</span><span>{money(invoice.paid)}</span></p>
              <p className={`flex justify-between font-extrabold ${invoice.due > 0 ? "text-red-600" : "text-emerald-700"}`}>
                <span>{invoice.due > 0 ? "Balance due" : "Balance"}</span><span>{money(invoice.due)}</span>
              </p>
            </div>
          </div>

          {(invoice.payments || []).length > 0 && (
            <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3.5 text-sm">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-400">Payment history</p>
              <ul className="mt-1.5 space-y-1 text-slate-600">
                {invoice.payments.map((p, i) => (
                  <li key={i} className="flex justify-between">
                    <span>{formatDate(p.date)} · {p.method}</span>
                    <strong className="text-slate-800">{money(p.amount)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {invoice.note && <p className="mt-4 text-sm text-slate-500"><strong className="text-slate-700">Note:</strong> {invoice.note}</p>}

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-slate-200 pt-5">
            <p className="max-w-sm text-[13px] leading-relaxed text-slate-500">
              Thank you for trusting Shah Clinic &amp; Medical Store. Please bring this bill on your next visit. Get well soon!
            </p>
            <div className="text-right text-[13px] text-slate-500">
              <p className="font-bold text-slate-700">For Shah Clinic &amp; Medical Store</p>
              <p className="mt-6 border-t border-slate-300 pt-1.5">Authorised signature</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2 print:hidden">
        <button type="button" onClick={onClose} className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">
          Close
        </button>
        <PrimaryBtn onClick={() => window.print()}>
          <Icon name="print" className="h-4 w-4" /> Print / Save Bill
        </PrimaryBtn>
      </div>
    </Modal>
  );
}
