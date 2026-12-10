"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "../components/Icons";
import { confirmAction, toastSuccess } from "../components/swal";
import { BillModal } from "./components/invoice-ui";
import {
  DEMO_TODAY,
  customerBalance,
  formatDate,
  lowStockMedicines,
  money,
  patientDue,
  supplierBalance,
  totalChargesDue,
  useStore,
} from "./components/store";
import { EmptyState, PageHeader, StatCard, StatusBadge } from "./components/ui";

export default function DashboardHome() {
  const { data, resetDemo } = useStore();
  const [bill, setBill] = useState(null); // {kind:'sale'|'purchase'|'patientCharge', invoice}

  const todayPatients = data.patients.filter((p) => p.date === DEMO_TODAY && p.status !== "Cancelled");
  const todaySales = data.sales.filter((s) => s.date === DEMO_TODAY);
  const todaySalesTotal = todaySales.reduce((sum, s) => sum + s.total, 0);
  const lowStock = lowStockMedicines(data);
  const unpaidCount =
    data.sales.filter((s) => s.due > 0).length +
    data.purchases.filter((p) => p.due > 0).length +
    data.patientCharges.filter((c) => c.due > 0).length;

  const recentBills = [
    ...data.sales.map((s) => ({ kind: "sale", invoice: s, party: s.customerName, label: "Sale" })),
    ...data.purchases.map((p) => ({ kind: "purchase", invoice: p, party: p.supplierName, label: "Purchase" })),
    ...data.patientCharges.map((c) => ({ kind: "patientCharge", invoice: c, party: c.patientName, label: "Patient Charge" })),
  ]
    .sort((a, b) => (b.invoice.date || "").localeCompare(a.invoice.date || ""))
    .slice(0, 6);

  const dueCustomers = data.customers
    .map((c) => ({ ...c, balance: customerBalance(data, c.id) }))
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance);
  const dueSuppliers = data.suppliers
    .map((s) => ({ ...s, balance: supplierBalance(data, s.id) }))
    .filter((s) => s.balance > 0)
    .sort((a, b) => b.balance - a.balance);

  const liveBill = bill
    ? {
        ...bill,
        invoice:
          (bill.kind === "sale" ? data.sales : bill.kind === "purchase" ? data.purchases : data.patientCharges).find(
            (x) => x.id === bill.invoice.id
          ) || bill.invoice,
      }
    : null;

  const quickActions = [
    { href: "/dashboard/sales", icon: "bag", label: "New Sale Bill", cls: "bg-teal-600 hover:bg-teal-700" },
    { href: "/dashboard/purchases", icon: "truck", label: "New Purchase", cls: "bg-slate-900 hover:bg-slate-700" },
    { href: "/dashboard/patient-charges", icon: "receipt", label: "Patient Charge", cls: "bg-violet-600 hover:bg-violet-700" },
    { href: "/dashboard/patients", icon: "calendar", label: "Book Appointment", cls: "bg-rose-500 hover:bg-rose-600" },
    { href: "/dashboard/medicines", icon: "pill", label: "Add Medicine", cls: "bg-amber-500 hover:bg-amber-600" },
  ];

  return (
    <div>
      <PageHeader
        title="Hello Everyboy"
        subtitle={`Here's what's happening at Shah Clinic & Medical Store today (${formatDate(DEMO_TODAY)}).`}
      >
        <div className="flex flex-wrap gap-2">
          {quickActions.slice(0, 2).map((a) => (
            <Link key={a.href} href={a.href} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-white shadow-md transition ${a.cls}`}>
              <Icon name={a.icon} className="h-4 w-4" /> {a.label}
            </Link>
          ))}
        </div>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard href="/dashboard/sales" icon="bag" iconCls="bg-teal-600" label="Today's Sales" value={money(todaySalesTotal)} sub={`${todaySales.length} bill(s) today`} />
        <StatCard href="/dashboard/patient-charges" icon="receipt" iconCls="bg-violet-600" label="Patient Charges Due" value={money(totalChargesDue(data))} sub={`${data.patientCharges.filter((c) => c.due > 0).length} unpaid bill(s)`} />
        <StatCard href="/dashboard/customers" icon="users" iconCls="bg-sky-600" label="Customer Balance Due" value={money(data.sales.reduce((s, x) => s + (x.due || 0), 0))} sub={`${dueCustomers.length} customer(s) with dues`} />
        <StatCard href="/dashboard/purchases" icon="truck" iconCls="bg-red-500" label="Supplier Payable" value={money(data.purchases.reduce((s, x) => s + (x.due || 0), 0))} sub={`${dueSuppliers.length} supplier(s) to pay`} />
        <StatCard href="/dashboard/medicines" icon="pill" iconCls="bg-emerald-600" label="Medicines in Stock" value={data.medicines.length} sub={`${lowStock.length} low-stock item(s)`} />
        <StatCard href="/dashboard/patients" icon="calendar" iconCls="bg-rose-500" label="Today's Appointments" value={todayPatients.length} sub={todayPatients.length ? todayPatients.map((p) => p.time).join(" · ") : "No visits yet today"} />
        <StatCard href="/dashboard/sales" icon="wallet" iconCls="bg-amber-500" label="Unpaid Bills" value={unpaidCount} sub="Sales + purchases + patient charges" />
        <StatCard href="/dashboard/customers" icon="users" iconCls="bg-slate-900" label="Total Customers" value={data.customers.length} sub={`${data.suppliers.length} suppliers · ${data.patients.length} patients`} />
      </div>

      {/* Quick actions */}
      <div className="mt-5 flex flex-wrap gap-2.5">
        {quickActions.map((a) => (
          <Link key={a.label} href={a.href} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 ${a.cls}`}>
            <Icon name={a.icon} className="h-4 w-4" /> {a.label}
          </Link>
        ))}
        <button
          type="button"
          onClick={async () => {
            if (
              await confirmAction({
                title: "Reset demo data?",
                text: "All dashboard data will go back to the original demo data. Your saved changes in this browser will be lost.",
                confirmText: "Yes, reset data",
                icon: "warning",
              })
            ) {
              resetDemo();
              toastSuccess("Demo data restored", "Dashboard has been reset to the original data.");
            }
          }}
          className="inline-flex items-center gap-2 rounded-full border border-dashed border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-500 transition hover:border-red-300 hover:text-red-600"
        >
          <Icon name="trash" className="h-4 w-4" /> Reset demo data
        </button>
      </div>

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-5">
        {/* Today's appointments */}
        <section className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-100 xl:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 font-extrabold text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600"><Icon name="calendar" className="h-5 w-5" /></span>
              Today&rsquo;s Appointments
            </h2>
            <Link href="/dashboard/patients" className="flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:underline">
              All patients <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          {todayPatients.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No appointments for today. Book one from Patients &amp; Appointments.</p>
          ) : (
            <ul className="mt-5 space-y-3">
              {todayPatients
                .slice()
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3.5">
                    <span className="w-20 shrink-0 font-extrabold text-teal-700">{p.time}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-slate-900">{p.name} <span className="text-xs font-semibold text-slate-400">· {p.id}</span></span>
                      <span className="block truncate text-sm text-slate-500">{p.doctor} — {p.reason}</span>
                    </span>
                    <span className="text-sm font-bold text-slate-700">{money(p.fee)}</span>
                    {patientDue(data, p.id) > 0 && <span className="text-xs font-extrabold text-red-600">{money(patientDue(data, p.id))} due</span>}
                    <StatusBadge status={p.status} />
                  </li>
                ))}
            </ul>
          )}

          {/* Low stock */}
          <h3 className="mt-8 flex items-center gap-2.5 font-extrabold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><Icon name="pill" className="h-5 w-5" /></span>
            Low Stock Alert
            {lowStock.length > 0 && <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-extrabold text-slate-900">{lowStock.length}</span>}
          </h3>
          {lowStock.length === 0 ? (
            <p className="py-5 text-sm text-slate-400">All medicines are sufficiently stocked.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {lowStock.map((m) => (
                <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 ring-1 ring-amber-100">
                  <Icon name="pill" className="h-5 w-5 shrink-0 text-amber-600" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-slate-900">{m.name}</span>
                    <span className="block text-xs font-medium text-slate-500">{m.sku} · {m.id}</span>
                  </span>
                  <span className="font-extrabold text-amber-700">{m.quantity} left</span>
                  <Link href="/dashboard/purchases" className="rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-amber-600">
                    Reorder
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent bills + dues */}
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-[1.75rem] bg-slate-900 p-6 text-white shadow-xl">
            <h2 className="flex items-center gap-2.5 font-extrabold">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400/20 text-teal-200"><Icon name="receipt" className="h-5 w-5" /></span>
              Recent Bills
            </h2>
            <ul className="mt-5 space-y-2.5">
              {recentBills.map(({ kind, invoice, party, label }) => (
                <li key={kind + invoice.id}>
                  <button
                    type="button"
                    onClick={() => setBill({ kind, invoice })}
                    className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-3 text-left ring-1 ring-white/10 transition hover:bg-white/[0.12]"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{invoice.id} <span className="text-xs font-semibold text-teal-300">· {label}</span></span>
                      <span className="block truncate text-[13px] text-slate-300">{party} · {formatDate(invoice.date)}</span>
                    </span>
                    <span className="text-right">
                      <span className="block font-extrabold">{money(invoice.total ?? invoice.amount)}</span>
                      <StatusBadge status={invoice.status} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-center text-[13px] text-slate-400">Click any bill to view / print it</p>
          </section>

          <section className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
            <h2 className="flex items-center gap-2.5 font-extrabold text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600"><Icon name="wallet" className="h-5 w-5" /></span>
              Outstanding Dues
            </h2>
            {dueCustomers.length === 0 && dueSuppliers.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">No outstanding dues. Everything is settled.</p>
            ) : (
              <div className="mt-5 space-y-5">
                {dueCustomers.length > 0 && (
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Customers owe us</p>
                    <ul className="mt-2.5 space-y-2">
                      {dueCustomers.map((c) => (
                        <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm">
                          <span className="min-w-0">
                            <span className="block truncate font-bold text-slate-800">{c.name}</span>
                            <span className="block truncate text-xs text-slate-400">{c.email}</span>
                          </span>
                          <strong className="text-red-600">{money(c.balance)}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {dueSuppliers.length > 0 && (
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">We owe suppliers</p>
                    <ul className="mt-2.5 space-y-2">
                      {dueSuppliers.map((s) => (
                        <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm">
                          <span className="min-w-0">
                            <span className="block truncate font-bold text-slate-800">{s.name}</span>
                            <span className="block truncate text-xs text-slate-400">{s.email}</span>
                          </span>
                          <strong className="text-amber-600">{money(s.balance)}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {liveBill && <BillModal kind={liveBill.kind} invoice={liveBill.invoice} onClose={() => setBill(null)} />}
      {recentBills.length === 0 && <EmptyState icon="receipt" title="No bills yet" desc="Create a sale, purchase or patient charge to see bills here." />}
    </div>
  );
}
