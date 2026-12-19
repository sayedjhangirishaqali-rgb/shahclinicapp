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

export default function SalesPage() {
  const { data, createSale, deleteInvoice } = useStore();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("All");
  const [modal, setModal] = useState(false);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [billId, setBillId] = useState(null);
  const [payId, setPayId] = useState(null);
  const [preselectCustomer, setPreselectCustomer] = useState("");

  const [form, setForm] = useState({
    customerId: "",
    date: "",
    items: [emptyItem()],
    discount: "",
    paidNow: "",
    method: "Cash",
    note: "",
  });

  // Preselect customer when coming from Customers page (?customer=CUS-xxx)
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const q = new URLSearchParams(window.location.search).get("customer");
        if (q) setPreselectCustomer(q);
      } catch {
        /* ignore */
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const openNew = () => {
    setErr("");
    setForm({
      customerId: preselectCustomer || data.customers[0]?.id || "",
      date: todayISO(),
      items: [emptyItem()],
      discount: "",
      paidNow: "",
      method: "Cash",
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
    if (!form.customerId) return setErr("Please select a customer.");
    if (!form.date) return setErr("Please pick the sale date.");
    const validItems = form.items.filter((i) => i.medicineId);
    if (validItems.length === 0) return setErr("Add at least one medicine to this bill.");
    for (const it of validItems) {
      const med = data.medicines.find((m) => m.id === it.medicineId);
      const qtySame = validItems.filter((x) => x.medicineId === it.medicineId).reduce((s, x) => s + Number(x.qty || 0), 0);
      if (!med) return setErr("One of the selected medicines no longer exists.");
      if (Number(it.qty) <= 0) return setErr(`Enter quantity for "${med.name}".`);
      if (qtySame > Number(med.quantity)) return setErr(`"${med.name}" only has ${med.quantity} in stock.`);
      if (it === validItems.find((x) => x.medicineId === it.medicineId) && Number(it.price) <= 0) {
        return setErr(`Enter a price for "${med.name}".`);
      }
    }
    if (Number(form.paidNow || 0) > summary.total) return setErr(`Paid amount cannot exceed bill total (${money(summary.total)}).`);
    createSale({
      customerId: form.customerId,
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
        ? `Sale bill created with ${money(dueAfter)} unpaid — it now shows in the customer's balance. Record payment anytime from this page.`
        : "Sale bill created and fully paid. Stock updated."
    );
    setModal(false);
    toastSuccess("Sale bill created", dueAfter > 0 ? `${money(dueAfter)} unpaid — added to customer balance.` : "Bill fully paid. Stock updated.");
  };

  const filtered = data.sales.filter(
    (s) =>
      (tab === "All" || s.status === tab) &&
      (s.id.toLowerCase().includes(query.toLowerCase()) ||
        s.customerName.toLowerCase().includes(query.toLowerCase()) ||
        s.customerId.toLowerCase().includes(query.toLowerCase()))
  );

  const bill = billId ? data.sales.find((s) => s.id === billId) : null;
  const payInvoice = payId ? data.sales.find((s) => s.id === payId) : null;

  const remove = async (s) => {
    if (await confirmDelete(`Delete sale bill ${s.id}?`, "Stock will be restored and the customer's balance updated.")) {
      deleteInvoice("sales", s.id);
      setNotice(`Sale bill ${s.id} deleted. Stock restored.`);
      toastSuccess("Bill deleted", `${s.id} removed — stock restored.`);
    }
  };

  return (
    <div>
      <PageHeader title="Sales" subtitle="Sale bills to customers. Unpaid / partial bills stay open, add to the customer's current balance, and can be paid later — stock is deducted automatically.">
        <PrimaryBtn onClick={openNew}><Icon name="plus" className="h-4 w-4" /> New Sale Bill</PrimaryBtn>
      </PageHeader>

      {notice && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-5 py-3.5 text-sm font-semibold text-teal-900">
          <span className="flex items-center gap-2.5"><Icon name="check" className="h-5 w-5 shrink-0 text-teal-600" /> {notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss" className="text-teal-600 hover:text-teal-900"><Icon name="x" className="h-4.5 w-4.5" /></button>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search invoice no. or customer…" />
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${tab === t ? "bg-slate-900 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-teal-300"}`}
            >
              {t} <span className={tab === t ? "text-teal-300" : "text-slate-400"}>({t === "All" ? data.sales.length : data.sales.filter((s) => s.status === t).length})</span>
            </button>
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-400">
          Total sales {money(filtered.reduce((s, x) => s + x.total, 0))} · Due {money(filtered.reduce((s, x) => s + x.due, 0))}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="bag" title="No sale bills found" desc="Create a sale bill — choose a customer, add medicines, and keep any unpaid balance to pay later.">
          <PrimaryBtn onClick={openNew}><Icon name="plus" className="h-4 w-4" /> New Sale Bill</PrimaryBtn>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[940px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>Invoice</th>
                <th className={thCls}>Customer</th>
                <th className={thCls}>Items</th>
                <th className={thCls}>Total</th>
                <th className={thCls}>Paid / Due</th>
                <th className={thCls}>Status</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="transition hover:bg-teal-50/50">
                  <td className={tdCls}>
                    <span className="font-extrabold text-slate-900">{s.id}</span>
                    <span className="block text-xs font-medium text-slate-400">{formatDate(s.date)}</span>
                  </td>
                  <td className={tdCls}>
                    <span className="font-bold text-slate-900">{s.customerName}</span>
                    <span className="block text-xs font-medium text-slate-400">{s.customerId}</span>
                  </td>
                  <td className={`${tdCls} max-w-[240px] truncate text-slate-500`}>{s.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}</td>
                  <td className={`${tdCls} font-extrabold text-slate-900`}>{money(s.total)}</td>
                  <td className={tdCls}>
                    <span className="font-semibold text-emerald-700">{money(s.paid)} paid</span>
                    {s.due > 0 && <span className="block font-bold text-red-600">{money(s.due)} due</span>}
                  </td>
                  <td className={tdCls}><StatusBadge status={s.status} /></td>
                  <td className={tdCls}>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button type="button" onClick={() => setBillId(s.id)} className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700">
                        <Icon name="receipt" className="h-3.5 w-3.5" /> Bill
                      </button>
                      {s.due > 0 && (
                        <button type="button" onClick={() => setPayId(s.id)} className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700">
                          <Icon name="wallet" className="h-3.5 w-3.5" /> Pay Dues
                        </button>
                      )}
                      <IconAction icon="trash" label={`Delete ${s.id}`} danger onClick={() => remove(s)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title="New Sale Bill" subtitle="Stock deducts automatically. Anything unpaid becomes the customer's balance." onClose={() => setModal(false)} wide>
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Customer *">
                <select value={form.customerId} onChange={(e) => setF("customerId", e.target.value)} className={inputCls}>
                  <option value="">Select customer…</option>
                  {data.customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.id}){c.email ? ` — ${c.email}` : ""}</option>
                  ))}
                </select>
              </Field>
              <Field label="Sale Date *">
                <input type="date" value={form.date} onChange={(e) => setF("date", e.target.value)} className={inputCls} />
              </Field>
            </div>

            <div className="mt-5">
              <InvoiceItemsForm items={form.items} setItems={(items) => setF("items", items)} medicines={data.medicines} mode="sale" />
            </div>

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
                <input value={form.note} onChange={(e) => setF("note", e.target.value)} placeholder="e.g. Balance will be paid next week" className={inputCls} />
              </Field>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-2xl bg-slate-50 px-4 py-3"><p className="text-[11px] font-extrabold uppercase text-slate-400">Subtotal</p><p className="mt-0.5 font-extrabold text-slate-900">{money(summary.subtotal)}</p></div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3"><p className="text-[11px] font-extrabold uppercase text-slate-400">Discount</p><p className="mt-0.5 font-extrabold text-slate-900">− {money(summary.discount)}</p></div>
              <div className="rounded-2xl bg-teal-50 px-4 py-3"><p className="text-[11px] font-extrabold uppercase text-teal-600">Bill Total</p><p className="mt-0.5 font-extrabold text-teal-800">{money(summary.total)}</p></div>
              <div className={`rounded-2xl px-4 py-3 ${dueAfter > 0 ? "bg-red-50" : "bg-emerald-50"}`}>
                <p className={`text-[11px] font-extrabold uppercase ${dueAfter > 0 ? "text-red-500" : "text-emerald-600"}`}>{dueAfter > 0 ? "Unpaid (balance)" : "Fully Paid"}</p>
                <p className={`mt-0.5 font-extrabold ${dueAfter > 0 ? "text-red-600" : "text-emerald-700"}`}>{money(dueAfter)}</p>
              </div>
            </div>

            <FormErr>{err}</FormErr>
            <div className="mt-6 flex justify-end gap-2">
              <GhostBtn onClick={() => setModal(false)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Icon name="check" className="h-4 w-4" /> Create Sale Bill</PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}

      {bill && <BillModal kind="sale" invoice={bill} onClose={() => setBillId(null)} />}
      {payInvoice && (
        <PaymentModal collection="sales" invoice={payInvoice} partyLabel="Customer" onClose={() => setPayId(null)} />
      )}
    </div>
  );
}

