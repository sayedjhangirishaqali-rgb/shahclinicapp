"use client";

import Icon from "../../components/Icons";

export const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-100";
export const labelCls = "mb-1.5 block text-[13px] font-bold text-slate-600";

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-[15px] text-slate-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function PrimaryBtn({ children, onClick, type = "button", className = "" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-teal-600/25 transition hover:bg-teal-700 ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostBtn({ children, onClick, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 ${className}`}
    >
      {children}
    </button>
  );
}

const statusStyles = {
  Paid: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  Partial: "bg-amber-100 text-amber-700 ring-amber-200",
  Unpaid: "bg-red-100 text-red-700 ring-red-200",
  Booked: "bg-sky-100 text-sky-700 ring-sky-200",
  Arrived: "bg-violet-100 text-violet-700 ring-violet-200",
  Done: "bg-teal-600 text-white ring-teal-600",
  Cancelled: "bg-slate-200 text-slate-600 ring-slate-300",
  Credit: "bg-red-100 text-red-700 ring-red-200",
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ring-1 ${statusStyles[status] || "bg-slate-100 text-slate-600 ring-slate-200"}`}>
      {status}
    </span>
  );
}

export function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="relative w-full max-w-sm">
      <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
      />
    </div>
  );
}

export function Modal({ title, subtitle, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
      <div className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-[1.75rem] bg-white shadow-2xl sm:rounded-[1.75rem] ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur sm:px-7">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-red-100 hover:text-red-600">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-6 sm:px-7">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, span = false }) {
  return (
    <label className={`block ${span ? "sm:col-span-2" : ""}`}>
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}

export function FormErr({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[13px] font-semibold text-red-600">{children}</p>;
}

export function EmptyState({ icon = "search", title, desc, children }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <h3 className="mt-4 font-extrabold text-slate-900">{title}</h3>
      {desc && <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">{desc}</p>}
      {children && <div className="mt-5 flex justify-center">{children}</div>}
    </div>
  );
}

export function IconAction({ icon, label, onClick, danger = false, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title || label}
      aria-label={label}
      className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
        danger ? "text-red-500 hover:bg-red-50" : "text-slate-500 hover:bg-teal-50 hover:text-teal-700"
      }`}
    >
      <Icon name={icon} className="h-4.5 w-4.5" />
    </button>
  );
}

export const thCls = "px-4 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500";
export const tdCls = "px-4 py-3.5 text-[15px] text-slate-700 align-middle";

export function StatCard({ icon, iconCls, label, value, sub, href }) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg ${iconCls}`}>
          <Icon name={icon} className="h-5.5 w-5.5" />
        </span>
        {href && <Icon name="arrow" className="h-4 w-4 text-slate-300" />}
      </div>
      <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
    </>
  );
  const cls = "rounded-[1.5rem] bg-white p-5 shadow-lg shadow-slate-200/50 ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-xl block";
  return href ? (
    <a href={href} className={cls}>{inner}</a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
