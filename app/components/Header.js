"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Icon from "./Icons";
import { navLinks, site } from "./site";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  return (
    <header className="sticky top-0 z-50 shadow-[0_2px_20px_rgba(13,148,136,0.10)]">
      {/* Top bar */}
      <div className="bg-teal-900 text-teal-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-[13px] sm:justify-between sm:px-6">
          <p className="flex items-center gap-2">
            <Icon name="clock" className="h-4 w-4 text-teal-300" />
            <span className="hidden sm:inline">Clinic: 9 AM – 9 PM (Mon–Sat)</span>
            <span className="sm:hidden">Open 9 AM – 9 PM</span>
            <span className="hidden md:inline text-teal-300">·</span>
            <span className="hidden md:inline">Medical Store open till 10 PM, all 7 days</span>
          </p>
          <div className="flex items-center gap-5">
            <a href={site.phoneHref} className="flex items-center gap-1.5 font-medium hover:text-white">
              <Icon name="phone" className="h-4 w-4 text-teal-300" /> {site.phone}
            </a>
            <a href={site.emailHref} className="hidden items-center gap-1.5 hover:text-white sm:flex">
              <Icon name="mail" className="h-4 w-4 text-teal-300" /> {site.email}
            </a>
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <nav className="border-b border-teal-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-lg shadow-teal-600/25 transition group-hover:scale-105">
              <Icon name="cross" className="h-6 w-6" />
            </span>
            <span className="leading-tight">
              <span className="block text-xl font-extrabold tracking-tight text-slate-900">
                Shah <span className="text-teal-600">Clinic</span>
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                &amp; Medical Store
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-5 py-2.5 text-[15px] font-semibold transition ${
                  isActive(link.href)
                    ? "bg-teal-600 text-white shadow-md shadow-teal-600/25"
                    : "text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/#medical-store"
              className="ml-2 rounded-full px-5 py-2.5 text-[15px] font-semibold text-slate-700 transition hover:bg-teal-50 hover:text-teal-700"
            >
              Medical Store
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/contact"
              className="hidden items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-teal-700 sm:flex"
            >
              <Icon name="calendar" className="h-4 w-4" />
              Book Appointment
            </Link>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-800 lg:hidden"
            >
              <Icon name={open ? "x" : "menu"} className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="border-t border-teal-100 bg-white px-4 pb-5 pt-2 lg:hidden">
            {[...navLinks, { href: "/#medical-store", label: "Medical Store" }].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`block rounded-xl px-4 py-3 text-base font-semibold ${
                  isActive(link.href) ? "bg-teal-600 text-white" : "text-slate-800 hover:bg-teal-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3.5 font-bold text-white"
            >
              <Icon name="calendar" className="h-5 w-5" /> Book Appointment
            </Link>
            <a href={site.phoneHref} className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-teal-200 px-4 py-3 font-semibold text-teal-700">
              <Icon name="phone" className="h-5 w-5" /> Call {site.phone}
            </a>
          </div>
        )}
      </nav>
    </header>
  );
}
