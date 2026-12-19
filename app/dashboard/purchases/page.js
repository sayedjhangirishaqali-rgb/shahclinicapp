"use client";
"use no memo";

import { useEffect, useState } from "react";
import Icon from "../../components/Icons";
import { confirmDelete, toastSuccess } from "../../components/swal";
import InvoiceItemsForm, { emptyItem, invoiceSummary } from "../components/InvoiceItemsForm";
import { BillModal, PaymentModal, paymentMethods, todayISO } from "../components/invoice-ui";
import { formatDate, money, useStore } from "../components/store";
import { EmptyState, Field, FormErr, GhostBtn, IconAction, Modal, PageHeader, PrimaryBtn, SearchBar, StatusBadge, inputCls, tdCls, thCls } from "../components/ui";

const tabs = ["All", "Paid", "Partial", "Unpaid"];

export default function PurchasesPage() {
  const { data, createPurchase, deleteInvoice } = useStore();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("All");
  const [modal, setModal] = useState(false);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [billId, setBillId] = useState(null);
  const [payId, setPayId] = useState(null);
  const [preselectSupplier, setPreselectSupplier] = useState("");

  const [form, setForm] = useState({
    supplierId: "",
    date: "",
    items: [emptyItem()],
    discount: "",
    paidNow: "",
    method: "Bank Transfer",
    note: "",
  });

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const q = new URLSearchParams(window.location.search).get("supplier");
        if (q) setPreselectSupplier(q);
      } catch {
        /* ignore */
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const openNew = () => {
    setErr("");
    setForm({
      supplierId: preselectSupplier || data.suppliers[0]?.id || "",
      date: todayISO(),
      items: [emptyItem()],
      discount: "",
      paidNow: "",
      method: "Bank Transfer",
      note: "",
    });
    setModal(true);
  };

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const summary = invoiceSummary(form.items, form.discount);
  const paidNum = Math.min(Math.max(Number(form.paidNow || 0), 0), summary.total);
  const dueAfter = summary.total - paidNum;

  const submit = (e) => {
    e.preventDefault();
    if (!form.supplierId) return setErr("Please select a supplier.");
    if (!form.date) return setErr("Please pick the purchase date.");
    const validItems = form.items.filter((i) => i.medicineId);
    if (validItems.length === 0) return setErr("Add at least one medicine to this purchase.");
    for (const it of validItems) {
      const med = data.medicines.find((m) => m.id === it.medicineId);
      if (!med) return setErr("One of the selected medicines no longer exists.");
      if (Number(it.qty) <= 0) return setErr(`Enter quantity for "${med.name}".`);
      if (Number(it.price) <= 0) return setErr(`Enter purchase rate for "${med.name}".`);
    }
    if (Number(form.paidNow || 0) > summary.total) return setErr(`Paid amount cannot exceed bill total (${money(summary.total)}).`);
    createPurchase({
      supplierId: form.supplierId,
      date: form.date,
      items: validItems.map((i) => {
        const med = data.medicines.find((m) => m.id === i.medicineId);
        return { medicineId: i.medicineId, name: med ? med.name : i.medicineId, qty: Number(i.qty), price: Number(i.price) };
      }),
      discount: summary.discount,
      paidNow: paidNum,
      method: form.method,
      note: form.note,
    });
    setNotice(
      dueAfter > 0
        ? `Purchase bill created — ${money(dueAfter)} payable to the supplier. Stock added to inventory. Pay later from this page.`
        : "Purchase bill created and fully paid. Stock added to inventory."
    );
    setModal(false);
    toastSuccess("Purchase bill created", dueAfter > 0 ? `${money(dueAfter)} payable to supplier. Stock added.` : "Bill fully paid. Stock added to inventory.");
  };

  const filtered = data.purchases.filter(
    (p) =>
      (tab === "All" || p.status === tab) &&
      (p.id.toLowerCase().includes(query.toLowerCase()) ||
        p.supplierName.toLowerCase().includes(query.toLowerCase()) ||
        p.supplierId.toLowerCase().includes(query.toLowerCase()))
  );

  const bill = billId ? data.purchases.find((p) => p.id === billId) : null;
  const payInvoice = payId ? data.purchases.find((p) => p.id === payId) : null;

  const remove = async (p) => {
    if (await confirmDelete(`Delete purchase bill ${p.id}?`, "The added stock will be removed from inventory.")) {
      deleteInvoice("purchases", p.id);
      setNotice(`Purchase bill ${p.id} deleted. Stock reversed.`);
      toastSuccess("Bill deleted", `${p.id} removed — stock reversed.`);
    }
  };

  return (
    <div>
      <PageHeader title="Purchases" subtitle="Purchase bills from suppliers. Stock increases automatically. Unpaid / partial bills become payable balance — pay them later from here.">
        <PrimaryBtn onClick={openNew}><Icon name="plus" className="h-4 w-4" /> New Purchase Bill</PrimaryBtn>
      </PageHeader>

      {notice && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-5 py-3.5 text-sm font-semibold text-teal-900">
          <span className="flex items-center gap-2.5"><Icon name="check" className="h-5 w-5 shrink-0 text-teal-600" /> {notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss" className="text-teal-600 hover:text-teal-900"><Icon name="x" className="h-4.5 w-4.5" /></button>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search invoice no. or supplier…" />
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${tab === t ? "bg-slate-900 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-teal-300"}`}
            >
              {t} <span className={tab === t ? "text-teal-300" : "text-slate-400"}>({t === "All" ? data.purchases.length : data.purchases.filter((p) => p.status === t).length})</span>
            </button>
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-400">
          Total purchases {money(filtered.reduce((s, x) => s + x.total, 0))} · Payable {money(filtered.reduce((s, x) => s + x.due, 0))}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="truck" title="No purchase bills found" desc="Record a purchase from a supplier — stock will increase and any unpaid amount will become payable balance.">
          <PrimaryBtn onClick={openNew}><Icon name="plus" className="h-4 w-4" /> New Purchase Bill</PrimaryBtn>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[940px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>Invoice</th>
                <th className={thCls}>Supplier</th>
                <th className={thCls}>Items</th>
                <th className={thCls}>Total</th>
                <th className={thCls}>Paid / Payable</th>
                <th className={thCls}>Status</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="transition hover:bg-teal-50/50">
                  <td className={tdCls}>
                    <span className="font-extrabold text-slate-900">{p.id}</span>
                    <span className="block text-xs font-medium text-slate-400">{formatDate(p.date)}</span>
                  </td>
                  <td className={tdCls}>
                    <span className="font-bold text-slate-900">{p.supplierName}</span>
                    <span className="block text-xs font-medium text-slate-400">{p.supplierId}</span>
                  </td>
                  <td className={`${tdCls} max-w-[240px] truncate text-slate-500`}>{p.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}</td>
                  <td className={`${tdCls} font-extrabold text-slate-900`}>{money(p.total)}</td>
                  <td className={tdCls}>
                    <span className="font-semibold text-emerald-700">{money(p.paid)} paid</span>
                    {p.due > 0 && <span className="block font-bold text-amber-600">{money(p.due)} payable</span>}
                  </td>
                  <td className={tdCls}><StatusBadge status={p.status} /></td>
                  <td className={tdCls}>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button type="button" onClick={() => setBillId(p.id)} className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700">
                        <Icon name="receipt" className="h-3.5 w-3.5" /> Bill
                      </button>
                      {p.due > 0 && (
                        <button type="button" onClick={() => setPayId(p.id)} className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700">
                          <Icon name="wallet" className="h-3.5 w-3.5" /> Pay Now
                        </button>
                      )}
                      <IconAction icon="trash" label={`Delete ${p.id}`} danger onClick={() => remove(p)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title="New Purchase Bill" subtitle="Stock increases automatically. Anything unpaid becomes payable to the supplier." onClose={() => setModal(false)} wide>
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Supplier *">
                <select value={form.supplierId} onChange={(e) => setF("supplierId", e.target.value)} className={inputCls}>
                  <option value="">Select supplier…</option>
                  {data.suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.id}){s.email ? ` — ${s.email}` : ""}</option>
                  ))}
                </select>
              </Field>
              <Field label="Purchase Date *">
                <input type="date" value={form.date} onChange={(e) => setF("date", e.target.value)} className={inputCls} />
              </Field>
            </div>

            <div className="mt-5">
              <InvoiceItemsForm items={form.items} setItems={(items) => setF("items", items)} medicines={data.medicines} mode="purchase" />
            </div>
            <p className="mt-2 text-xs font-medium text-slate-400">Medicine not in the list? Add it first from the Medicines module, then purchase it here.</p>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Field label="Discount (Rs.)">
                <input type="number" min="0" step="any" value={form.discount} onChange={(e) => setF("discount", e.target.value)} placeholder="0" className={inputCls} />
              </Field>
              <Field label="Paid Now (Rs.)">
                <input type="number" min="0" step="any" value={form.paidNow} onChange={(e) => setF("paidNow", e.target.value)} placeholder="Leave 0 for full unpaid bill" className={inputCls} />
              </Field>
              <Field label="Payment Method">
                <select value={form.method} onChange={(e) => setF("method", e.target.value)} className={inputCls}>
                  {[...paymentMethods, "Credit"].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </Field>
              <Field label="Note (optional)" span>
                <input value={form.note} onChange={(e) => setF("note", e.target.value)} placeholder="e.g. Supplier bill no. MS-8821, payment due in 7 days" className={inputCls} />
              </Field>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-2xl bg-slate-50 px-4 py-3"><p className="text-[11px] font-extrabold uppercase text-slate-400">Subtotal</p><p className="mt-0.5 font-extrabold text-slate-900">{money(summary.subtotal)}</p></div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3"><p className="text-[11px] font-extrabold uppercase text-slate-400">Discount</p><p className="mt-0.5 font-extrabold text-slate-900">− {money(summary.discount)}</p></div>
              <div className="rounded-2xl bg-teal-50 px-4 py-3"><p className="text-[11px] font-extrabold uppercase text-teal-600">Bill Total</p><p className="mt-0.5 font-extrabold text-teal-800">{money(summary.total)}</p></div>
              <div className={`rounded-2xl px-4 py-3 ${dueAfter > 0 ? "bg-amber-50" : "bg-emerald-50"}`}>
                <p className={`text-[11px] font-extrabold uppercase ${dueAfter > 0 ? "text-amber-600" : "text-emerald-600"}`}>{dueAfter > 0 ? "Payable Balance" : "Fully Paid"}</p>
                <p className={`mt-0.5 font-extrabold ${dueAfter > 0 ? "text-amber-700" : "text-emerald-700"}`}>{money(dueAfter)}</p>
              </div>
            </div>

            <FormErr>{err}</FormErr>
            <div className="mt-6 flex justify-end gap-2">
              <GhostBtn onClick={() => setModal(false)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Icon name="check" className="h-4 w-4" /> Create Purchase Bill</PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}

      {bill && <BillModal kind="purchase" invoice={bill} onClose={() => setBillId(null)} />}
      {payInvoice && (
        <PaymentModal collection="purchases" invoice={payInvoice} partyLabel="Supplier" onClose={() => setPayId(null)} />
      )}
    </div>
  );
}

