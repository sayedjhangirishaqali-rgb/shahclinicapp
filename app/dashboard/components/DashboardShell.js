"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "../../components/Icons";
import { toastSuccess } from "../../components/swal";
import { lowStockMedicines, totalChargesDue, totalPurchasesDue, totalSalesDue, useStore } from "./store";

const nav = [
  { href: "/dashboard", label: "Overview", icon: "grid", exact: true },
  { href: "/dashboard/categories", label: "Categories", icon: "tag" },
  { href: "/dashboard/medicines", label: "Medicines", icon: "pill" },
  { href: "/dashboard/customers", label: "Customers", icon: "users" },
  { href: "/dashboard/suppliers", label: "Suppliers", icon: "truck" },
  { href: "/dashboard/patients", label: "Patients & Appointments", icon: "calendar" },
  { href: "/dashboard/sales", label: "Sales", icon: "bag" },
  { href: "/dashboard/purchases", label: "Purchases", icon: "chart" },
  { href: "/dashboard/patient-charges", label: "Patient Charges", icon: "receipt" },
  { href: "/dashboard/messages", label: "Messages", icon: "mail" },
];

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data } = useStore();

  const isLoginPage = pathname === "/login";
  const [authed, setAuthed] = useState(false);

  // Auth gate: every dashboard page (except login) needs a valid session cookie.
  useEffect(() => {
    if (isLoginPage) return;
    const t = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const result = await res.json();
        if (result.authed) {
          setAuthed(true);
        } else {
          router.replace("/login");
        }
      } catch {
        router.replace("/dashboard/login");
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [isLoginPage, router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {
      /* cookie cleared on server may fail offline — still leave the dashboard */
    }
    setAuthed(false);
    setOpen(false);
    toastSuccess("Logged out", "You have been logged out of the dashboard.");
    router.push("/login");
    router.refresh();
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-700 px-4 text-center text-white">
        <span className="flex h-16 w-16 animate-pulse items-center justify-center rounded-3xl bg-white/15 ring-1 ring-white/25">
          <Icon name="shield" className="h-8 w-8" />
        </span>
        <div>
          <p className="text-lg font-extrabold">Checking your session…</p>
          <p className="mt-1 text-sm text-teal-100/80">Shah Clinic &amp; Medical Store Dashboard</p>
        </div>
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      </div>
    );
  }

  const todayTitle =
    nav.find((n) => (n.exact ? pathname === n.href : pathname?.startsWith(n.href)))?.label || "Dashboard";

  const dueCount =
    data.sales.filter((s) => s.due > 0).length +
    data.purchases.filter((p) => p.due > 0).length +
    data.patientCharges.filter((c) => c.due > 0).length;
  const lowStock = lowStockMedicines(data).length;
  const totalDue = totalSalesDue(data) + totalChargesDue(data) + totalPurchasesDue(data);

  const badgeFor = (href) => {
    if (href === "/dashboard/medicines" && lowStock) return { n: lowStock, cls: "bg-amber-400 text-slate-900" };
    if ((href === "/dashboard/sales" || href === "/dashboard/purchases" || href === "/dashboard/patient-charges") && dueCount) {
      const byHref =
        href === "/dashboard/sales"
          ? data.sales.filter((s) => s.due > 0).length
          : href === "/dashboard/purchases"
            ? data.purchases.filter((p) => p.due > 0).length
            : data.patientCharges.filter((c) => c.due > 0).length;
      if (byHref) return { n: byHref, cls: "bg-red-500 text-white" };
    }
    return null;
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <Link href="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-3 px-5 py-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-400 text-white shadow-lg shadow-teal-500/30">
          <Icon name="cross" className="h-6 w-6" />
        </span>
        <span className="leading-tight">
          <span className="block text-[17px] font-extrabold text-white">Shah Clinic</span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300">Admin Dashboard</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pb-1.5 pt-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-teal-400/70">Modules</p>
        {nav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
          const badge = badgeFor(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14.5px] font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-md shadow-teal-500/30"
                  : "text-teal-50/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon name={item.icon} className="h-5 w-5 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {badge && (
                <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${badge.cls}`}>
                  {badge.n}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-4 py-4">
        {totalDue > 0 && (
          <div className="mb-3 rounded-2xl bg-white/[0.07] px-4 py-3 ring-1 ring-white/10">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-teal-300">Total outstanding dues</p>
            <p className="mt-0.5 text-lg font-extrabold text-white">Rs. {totalDue.toLocaleString("en-PK")}</p>
            <p className="text-xs text-teal-100/70">Unpaid bills across sales, purchases &amp; patient charges</p>
          </div>
        )}
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-teal-50/80 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name="home" className="h-5 w-5" /> View Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-200/90 transition hover:bg-red-500/15 hover:text-red-100"
        >
          <Icon name="logout" className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f2f7f5]">
      {/* Sidebar - desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-teal-950 lg:block">{SidebarContent}</aside>

      {/* Sidebar - mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-teal-950 shadow-2xl">{SidebarContent}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top navbar */}
        <header className="sticky top-0 z-30 border-b border-teal-100 bg-white/90 shadow-[0_2px_16px_rgba(13,148,136,0.06)] backdrop-blur">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
              >
                <Icon name="menu" className="h-5.5 w-5.5" />
              </button>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-600">Dashboard</p>
                <h2 className="text-lg font-extrabold leading-tight text-slate-900">{todayTitle}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-2 text-[13px] font-bold text-emerald-700 ring-1 ring-emerald-100 md:flex">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Store &amp; Clinic Open
              </span>
              <Link
                href="/dashboard/sales"
                className="hidden items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700 sm:flex"
              >
                <Icon name="plus" className="h-4 w-4" /> New Sale
              </Link>
              <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-emerald-500 text-xs font-extrabold text-white">
                  SC
                </span>
                <span className="hidden leading-tight sm:block">
                  <span className="block text-[13px] font-extrabold text-slate-900">Clinic Admin</span>
                  <span className="block text-[11px] font-medium text-slate-400">Shah Clinic &amp; Store</span>
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>

        <footer className="px-6 pb-8 text-center text-[13px] text-slate-400">
          Shah Clinic &amp; Medical Store — Dashboard · Data is saved in this browser (demo mode)
        </footer>
      </div>
    </div>
  );
}
