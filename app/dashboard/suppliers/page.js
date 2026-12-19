"use client";
"use no memo";

import Link from "next/link";
import { useState } from "react";
import Icon from "../../components/Icons";
import { confirmDelete, toastSuccess } from "../../components/swal";
import { BillModal } from "../components/invoice-ui";
import { formatDate, money, supplierBalance, useStore } from "../components/store";
import { EmptyState, Field, FormErr, GhostBtn, IconAction, Modal, PageHeader, PrimaryBtn, SearchBar, StatusBadge, inputCls, tdCls, thCls } from "../components/ui";

const blank = { id: "", name: "", email: "", phone: "", company: "", address: "" };

export default function SuppliersPage() {
  const { data, saveSupplier, deleteSupplier } = useStore();
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [err, setErr] = useState("");
  const [billId, setBillId] = useState(null);
  const [historyId, setHistoryId] = useState(null);

  const filtered = data.suppliers.filter((s) => {
    const q = query.toLowerCase();
    return s.name.toLowerCase().includes(q) || (s.email || "").toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || (s.company || "").toLowerCase().includes(q);
  });

  const billsOf = (sid) => data.purchases.filter((p) => p.supplierId === sid);
  const openAdd = () => { setErr(""); setModal({ ...blank }); };
  const openEdit = (s) => { setErr(""); setModal({ ...s }); };

  const submit = (e) => {
    e.preventDefault();
    if (!modal.name.trim()) return setErr("Supplier name is required.");
    if (modal.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(modal.email.trim())) return setErr("Enter a valid email address.");
    const isEdit = Boolean(modal.id);
    saveSupplier({ id: modal.id || "", name: modal.name.trim(), email: modal.email.trim(), phone: modal.phone.trim(), company: modal.company.trim(), address: modal.address.trim() });
    setModal(null);
    toastSuccess(isEdit ? "Supplier updated" : "Supplier added", `${modal.name.trim()} saved.`);
  };

  const remove = async (s) => {
    if (await confirmDelete(`Delete "${s.name}"?`, `Supplier ${s.id} will be removed from the list.`)) {
      deleteSupplier(s.id);
      toastSuccess("Supplier deleted", `"${s.name}" removed.`);
    }
  };

  const bill = billId ? data.purchases.find((p) => p.id === billId) : null;
  const historySupplier = historyId ? data.suppliers.find((s) => s.id === historyId) : null;

  return (
    <div>
      <PageHeader title="Suppliers" subtitle="Medicine suppliers with email and live current balance. Balance = amount we still have to pay on purchase bills — it updates automatically when you create a purchase or record a payment.">
        <PrimaryBtn onClick={openAdd}><Icon name="plus" className="h-4 w-4" /> Add Supplier</PrimaryBtn>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search name, email, company or ID…" />
        <span className="text-sm font-semibold text-slate-400">
          {filtered.length} supplier(s) · we owe {money(filtered.reduce((s, x) => s + supplierBalance(data, x.id), 0))}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="truck" title="No suppliers found" desc="Add a supplier so you can record purchases from them.">
          <PrimaryBtn onClick={openAdd}><Icon name="plus" className="h-4 w-4" /> Add Supplier</PrimaryBtn>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>Supplier (ID)</th>
                <th className={thCls}>Email</th>
                <th className={thCls}>Phone</th>
                <th className={thCls}>Current Balance (Payable)</th>
                <th className={thCls}>Total Purchases</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => {
                const bal = supplierBalance(data, s.id);
                const bills = billsOf(s.id);
                const totalPurchases = bills.reduce((sum, b) => sum + b.total, 0);
                const unpaid = bills.filter((b) => b.due > 0).length;
                return (
                  <tr key={s.id} className="transition hover:bg-teal-50/50">
                    <td className={tdCls}>
                      <span className="font-bold text-slate-900">{s.name}</span>
                      <span className="block text-xs font-medium text-slate-400">{s.id}{s.company ? ` · ${s.company}` : ""}</span>
                    </td>
                    <td className={`${tdCls} text-[14.5px]`}>
                      {s.email ? <a href={`mailto:${s.email}`} className="font-medium text-teal-700 hover:underline">{s.email}</a> : <span className="text-slate-400">—</span>}
                    </td>
                    <td className={tdCls}>{s.phone || "—"}</td>
                    <td className={tdCls}>
                      {bal > 0 ? (
                        <span className="rounded-full bg-amber-100 px-3 py-1 font-extrabold text-amber-800">{money(bal)} payable</span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-700">Settled</span>
                      )}
                      {unpaid > 0 && <span className="block text-xs font-semibold text-slate-400">{unpaid} unpaid bill(s)</span>}
                    </td>
                    <td className={tdCls}>
                      {money(totalPurchases)}
                      <span className="block text-xs text-slate-400">{bills.length} bill(s)</span>
                    </td>
                    <td className={tdCls}>
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        <Link href={`/dashboard/purchases?supplier=${s.id}`} className="mr-1 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700">New Purchase</Link>
                        <button type="button" onClick={() => setHistoryId(s.id)} className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-extrabold text-slate-600 hover:border-teal-300 hover:text-teal-700">History</button>
                        <IconAction icon="edit" label={`Edit ${s.name}`} onClick={() => openEdit(s)} />
                        <IconAction icon="trash" label={`Delete ${s.name}`} danger onClick={() => remove(s)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {historySupplier && (
        <Modal title={`${historySupplier.name} — Purchase History`} subtitle={`${historySupplier.id} · ${historySupplier.email} · Payable ${money(supplierBalance(data, historySupplier.id))}`} onClose={() => setHistoryId(null)} wide>
          {billsOf(historySupplier.id).length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">No purchases yet from this supplier.</p>
          ) : (
            <div className="space-y-2.5">
              {billsOf(historySupplier.id).map((b) => (
                <div key={b.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-900">{b.id} <span className="text-xs font-semibold text-slate-400">· {formatDate(b.date)}</span></span>
                    <span className="block truncate text-sm text-slate-500">{b.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-extrabold text-slate-900">{money(b.total)}</span>
                    {b.due > 0 && <span className="text-xs font-bold text-amber-600">{money(b.due)} payable</span>}
                  </span>
                  <StatusBadge status={b.status} />
                  <button type="button" onClick={() => setBillId(b.id)} className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700">
                    <Icon name="receipt" className="h-3.5 w-3.5" /> Bill
                  </button>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {modal && (
        <Modal title={modal.id ? `Edit Supplier — ${modal.id}` : "Add New Supplier"} subtitle="Name and email appear on every purchase bill." onClose={() => setModal(null)}>
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Supplier / Contact Name *">
                <input value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} placeholder="e.g. MediSupply Distributors" className={inputCls} autoFocus />
              </Field>
              <Field label="Supplier ID">
                <input value={modal.id || "Auto-generated (SUP-xxx)"} disabled className={`${inputCls} bg-slate-50 font-mono text-slate-400`} />
              </Field>
              <Field label="Company">
                <input value={modal.company} onChange={(e) => setModal({ ...modal, company: e.target.value })} placeholder="Company name (if different)" className={inputCls} />
              </Field>
              <Field label="Phone">
                <input value={modal.phone} onChange={(e) => setModal({ ...modal, phone: e.target.value })} placeholder="98XXX XXXXX" className={inputCls} />
              </Field>
              <Field label="Email" span>
                <input type="email" value={modal.email} onChange={(e) => setModal({ ...modal, email: e.target.value })} placeholder="orders@supplier.pk" className={inputCls} />
              </Field>
              <Field label="Address" span>
                <input value={modal.address} onChange={(e) => setModal({ ...modal, address: e.target.value })} placeholder="Godown / office address" className={inputCls} />
              </Field>
            </div>
            {modal.id && (
              <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                Current payable balance: {money(supplierBalance(data, modal.id))} — from unpaid purchase bills.
              </p>
            )}
            <FormErr>{err}</FormErr>
            <div className="mt-6 flex justify-end gap-2">
              <GhostBtn onClick={() => setModal(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Icon name="check" className="h-4 w-4" /> {modal.id ? "Save Changes" : "Add Supplier"}</PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}

      {bill && <BillModal kind="purchase" invoice={bill} onClose={() => setBillId(null)} />}
    </div>
  );
}

