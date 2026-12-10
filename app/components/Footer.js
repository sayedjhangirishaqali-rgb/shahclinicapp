import Link from "next/link";
import Icon from "./Icons";
import { site } from "./site";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact & Appointment" },
  { href: "/#clinic", label: "Clinic Services" },
  { href: "/#medical-store", label: "Medical Store" },
  { href: "/about#doctors", label: "Our Doctors" },
  { href: "/dashboard", label: "Dashboard (Staff)" },
];

export default function Footer() {
  return (
    <footer className="bg-teal-950 text-teal-50">
      {/* CTA strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:px-6 lg:flex-row lg:text-left">
          <div>
            <p className="text-xl font-bold text-white">Not feeling well? Walk in or book in 30 seconds.</p>
            <p className="mt-1 text-sm text-teal-200">Same-day appointments · Prescription filled at our own medical store</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="rounded-full bg-white px-6 py-3 text-sm font-bold text-teal-800 transition hover:bg-teal-100">
              Book Appointment
            </Link>
            <a href={site.phoneHref} className="flex items-center gap-2 rounded-full border border-teal-400/50 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              <Icon name="phone" className="h-4 w-4" /> {site.phone}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-400 text-white">
              <Icon name="cross" className="h-6 w-6" />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-extrabold text-white">Shah <span className="text-teal-300">Clinic</span></span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-300">&amp; Medical Store</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-teal-100/80">
            Trusted family clinic and fully-licensed medical store — honest advice, genuine medicines, and care that treats you like family since 2001.
          </p>
          <div className="mt-5 flex gap-2">
            {["Licensed Pharmacy", "Registered Doctors", "Genuine Medicines"].map((b) => (
              <span key={b} className="rounded-full border border-teal-400/30 bg-white/5 px-3 py-1 text-[11px] font-semibold text-teal-200">
                {b}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-teal-300">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {quickLinks.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-teal-100/85 transition hover:text-white hover:underline hover:decoration-teal-400 hover:underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-teal-300">Clinic Timings</h3>
          <ul className="mt-4 space-y-3 text-sm text-teal-100/85">
            {site.hours.map((h) => (
              <li key={h.days} className="flex gap-2.5">
                <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                <span>
                  <span className="block font-semibold text-white">{h.days}</span>
                  {h.time}
                </span>
              </li>
            ))}
            <li className="rounded-xl bg-red-500/15 px-3 py-2 text-[13px] font-medium text-red-200">
              Emergency? Call us anytime — we will guide you on the phone.
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-teal-300">Visit Us</h3>
          <ul className="mt-4 space-y-3.5 text-sm text-teal-100/85">
            <li className="flex gap-2.5">
              <Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
              <span>{site.address}<br />{site.city}</span>
            </li>
            <li>
              <a href={site.phoneHref} className="flex gap-2.5 hover:text-white">
                <Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" /> {site.phone}
              </a>
            </li>
            <li>
              <a href={site.emailHref} className="flex gap-2.5 hover:text-white">
                <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" /> {site.email}
              </a>
            </li>
          </ul>
          <Link href="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-teal-300 hover:text-white">
            Get directions &amp; contact <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-[13px] text-teal-200/70 sm:px-6 md:flex-row md:text-left">
          <p>© 2026 {site.name} &amp; {site.storeName}. All rights reserved.</p>
          <p>Drug Licence No. 20-123456 · Clinic Reg. No. MC-7890</p>
        </div>
      </div>
    </footer>
  );
}
