"use client";
"use no memo";

import Link from "next/link";
import { useState } from "react";
import Icon from "../../components/Icons";
import { confirmDelete, toastSuccess } from "../../components/swal";
import { BillModal } from "../components/invoice-ui";
import { customerBalance, formatDate, money, useStore } from "../components/store";
import { EmptyState, Field, FormErr, GhostBtn, IconAction, Modal, PageHeader, PrimaryBtn, SearchBar, StatusBadge, inputCls, tdCls, thCls } from "../components/ui";

const blank = { id: "", name: "", email: "", phone: "", address: "" };

export default function CustomersPage() {
  const { data, saveCustomer, deleteCustomer } = useStore();
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [err, setErr] = useState("");
  const [billId, setBillId] = useState(null);
  const [historyId, setHistoryId] = useState(null);

  const filtered = data.customers.filter((c) => {
    const q = query.toLowerCase();
    return c.name.toLowerCase().includes(q) || (c.email || "").toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || (c.phone || "").includes(q);
  });

  const billsOf = (cid) => data.sales.filter((s) => s.customerId === cid);
  const openAdd = () => { setErr(""); setModal({ ...blank }); };
  const openEdit = (c) => { setErr(""); setModal({ ...c }); };

  const submit = (e) => {
    e.preventDefault();
    if (!modal.name.trim()) return setErr("Customer name is required.");
    if (modal.email && modal.email !== "—" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(modal.email.trim())) return setErr("Enter a valid email address.");
    const isEdit = Boolean(modal.id);
    saveCustomer({ id: modal.id || "", name: modal.name.trim(), email: modal.email.trim() || "—", phone: modal.phone.trim(), address: modal.address.trim() });
    setModal(null);
    toastSuccess(isEdit ? "Customer updated" : "Customer added", `${modal.name.trim()} saved${modal.email.trim() ? ` · ${modal.email.trim()}` : ""}.`);
  };

  const remove = async (c) => {
    if (await confirmDelete(`Delete "${c.name}"?`, `Customer ${c.id} will be removed from the list.`)) {
      deleteCustomer(c.id);
      toastSuccess("Customer deleted", `"${c.name}" removed.`);
    }
  };

  const bill = billId ? data.sales.find((s) => s.id === billId) : null;
  const historyCustomer = historyId ? data.customers.find((c) => c.id === historyId) : null;

  return (
    <div>
      <PageHeader title="Customers" subtitle="Store customers with email and live current balance. Balance = unpaid amount on sale bills — it updates automatically when you create a sale or record a payment.">
        <PrimaryBtn onClick={openAdd}><Icon name="plus" className="h-4 w-4" /> Add Customer</PrimaryBtn>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search name, email, phone or ID…" />
        <span className="text-sm font-semibold text-slate-400">
          {filtered.length} customer(s) · total receivable {money(filtered.reduce((s, c) => s + customerBalance(data, c.id), 0))}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="users" title="No customers found" desc="Add your first customer — name and email are enough to start billing them.">
          <PrimaryBtn onClick={openAdd}><Icon name="plus" className="h-4 w-4" /> Add Customer</PrimaryBtn>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>Customer (ID)</th>
                <th className={thCls}>Email</th>
                <th className={thCls}>Phone</th>
                <th className={thCls}>Current Balance</th>
                <th className={thCls}>Total Sales</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => {
            if (!c) return null;
                const bal = customerBalance(data, c.id);
                const bills = billsOf(c.id);
                const totalSales = bills.reduce((s, b) => s + b.total, 0);
                const unpaid = bills.filter((b) => b.due > 0).length;
                return (
                  <tr key={c.id} className="transition hover:bg-teal-50/50">
                    <td className={tdCls}>
                      <span className="font-bold text-slate-900">{c.name}</span>
                      <span className="block text-xs font-medium text-slate-400">{c.id}{c.address ? ` · ${c.address}` : ""}</span>
                    </td>
                    <td className={`${tdCls} text-[14.5px]`}>
                      {c.email && c.email !== "—" ? <a href={`mailto:${c.email}`} className="font-medium text-teal-700 hover:underline">{c.email}</a> : <span className="text-slate-400">—</span>}
                    </td>
                    <td className={tdCls}>{c.phone || "—"}</td>
                    <td className={tdCls}>
                      {bal > 0 ? (
                        <span className="rounded-full bg-red-100 px-3 py-1 font-extrabold text-red-700">{money(bal)} due</span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-700">Settled</span>
                      )}
                      {unpaid > 0 && <span className="block text-xs font-semibold text-slate-400">{unpaid} unpaid bill(s)</span>}
                    </td>
                    <td className={tdCls}>
                      {money(totalSales)}
                      <span className="block text-xs text-slate-400">{bills.length} bill(s)</span>
                    </td>
                    <td className={tdCls}>
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        <Link href={`/dashboard/sales?customer=${c.id}`} className="mr-1 rounded-full bg-teal-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700">New Sale</Link>
                        <button type="button" onClick={() => setHistoryId(c.id)} className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-extrabold text-slate-600 hover:border-teal-300 hover:text-teal-700">History</button>
                        <IconAction icon="edit" label={`Edit ${c.name}`} onClick={() => openEdit(c)} />
                        <IconAction icon="trash" label={`Delete ${c.name}`} danger onClick={() => remove(c)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {historyCustomer && (
        <Modal title={`${historyCustomer.name} — Purchase History`} subtitle={`${historyCustomer.id} · ${historyCustomer.email} · Balance ${money(customerBalance(data, historyCustomer.id))}`} onClose={() => setHistoryId(null)} wide>
          {billsOf(historyCustomer.id).length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">No sales yet for this customer.</p>
          ) : (
            <div className="space-y-2.5">
              {billsOf(historyCustomer.id).map((b) => (
                <div key={b.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-900">{b.id} <span className="text-xs font-semibold text-slate-400">· {formatDate(b.date)}</span></span>
                    <span className="block truncate text-sm text-slate-500">{b.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-extrabold text-slate-900">{money(b.total)}</span>
                    {b.due > 0 && <span className="text-xs font-bold text-red-600">{money(b.due)} due</span>}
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
        <Modal title={modal.id ? `Edit Customer — ${modal.id}` : "Add New Customer"} subtitle="Name and email are used on every sale bill." onClose={() => setModal(null)}>
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name *">
                <input value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} placeholder="e.g. Fatima Sheikh" className={inputCls} autoFocus />
              </Field>
              <Field label="Customer ID">
                <input value={modal.id || "Auto-generated (CUS-xxx)"} disabled className={`${inputCls} bg-slate-50 font-mono text-slate-400`} />
              </Field>
              <Field label="Email">
                <input type="email" value={modal.email} onChange={(e) => setModal({ ...modal, email: e.target.value })} placeholder="name@example.com" className={inputCls} />
              </Field>
              <Field label="Phone">
                <input value={modal.phone} onChange={(e) => setModal({ ...modal, phone: e.target.value })} placeholder="98XXX XXXXX" className={inputCls} />
              </Field>
              <Field label="Address" span>
                <input value={modal.address} onChange={(e) => setModal({ ...modal, address: e.target.value })} placeholder="House / street / area" className={inputCls} />
              </Field>
            </div>
            {modal.id && (
              <p className="mt-4 rounded-2xl bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-800">
                Current balance: {money(customerBalance(data, modal.id))} — calculated from unpaid sale bills. Edit it by recording payments on those bills.
              </p>
            )}
            <FormErr>{err}</FormErr>
            <div className="mt-6 flex justify-end gap-2">
              <GhostBtn onClick={() => setModal(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Icon name="check" className="h-4 w-4" /> {modal.id ? "Save Changes" : "Add Customer"}</PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}

      {bill && <BillModal kind="sale" invoice={bill} onClose={() => setBillId(null)} />}
    </div>
  );
}

