import Image from "next/image";
import Link from "next/link";
import Icon from "../components/Icons";
import StoreSection from "../components/StoreSection";
import { clinicServices, doctors, site, testimonials } from "../components/site";

export const metadata = {
  title: "Shah Clinic & Medical Store — Trusted Family Healthcare",
  description:
    "Experienced doctors, complete family healthcare, lab tests, vaccination and a fully-licensed medical store with genuine medicines and home delivery.",
};

const stats = [
  { value: "25+", label: "Years of service" },
  { value: "50,000+", label: "Patients cared for" },
  { value: "5,000+", label: "Medicines in stock" },
  { value: "4.9 / 5", label: "Patient rating" },
];

const whyUs = [
  { icon: "shield", title: "Honest, no unnecessary tests", desc: "We treat only what is needed — and explain every medicine in simple language." },
  { icon: "pill", title: "Clinic + store, one stop", desc: "Consult the doctor, fill your prescription next door in minutes. No running around town." },
  { icon: "truck", title: "Home delivery of medicines", desc: "Free delivery within 3 km on orders above ₹499 — especially helpful for elders and chronic patients." },
  { icon: "users", title: "Family care for all ages", desc: "From infants to grandparents, one trusted clinic that knows your family's complete health history." },
];

export default function Home() {
  return (
    <>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-600 text-white">
        <div className="dot-pattern pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-teal-300/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-2 lg:pb-28 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest ring-1 ring-white/25">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
              Clinic &amp; Medical Store · Open Today till 10 PM
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Your family&rsquo;s health,
              <span className="text-teal-200"> cared for under one roof.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-teal-50/90">
              Experienced doctors for everyday illness, child care, diabetes and heart screening — plus a
              fully-licensed medical store with genuine medicines, honest prices and home delivery.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-teal-800 shadow-xl shadow-teal-900/20 transition hover:-translate-y-0.5 hover:bg-teal-50"
              >
                <Icon name="calendar" className="h-5 w-5" /> Book Appointment
              </Link>
              <a
                href="#medical-store"
                className="flex items-center gap-2 rounded-full border border-white/50 px-7 py-3.5 font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                <Icon name="pill" className="h-5 w-5" /> Visit Medical Store
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-teal-50/90">
              <span className="flex items-center gap-2">
                <span className="flex text-amber-300">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Icon key={i} name="star" className="h-4 w-4 fill-current" />
                  ))}
                </span>
                4.9 rated by 2,300+ patients
              </span>
              <span className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-teal-200" /> Same-day appointment</span>
              <span className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-teal-200" /> No waiting, walk-ins welcome</span>
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-teal-950/40 ring-4 ring-white/20">
              <Image
                src="https://images.unsplash.com/photo-1666214280557-f1b5022eb634?q=80&w=1400&auto=format&fit=crop"
                alt="Doctor consulting a patient at Shah Clinic"
                width={1200}
                height={900}
                className="h-[420px] w-full object-cover lg:h-[500px]"
                priority
              />
            </div>
            {/* Floating cards */}
            <div className="animate-floaty absolute -left-3 top-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-800 shadow-xl sm:-left-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <Icon name="heart" className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-extrabold">Next slot today</p>
                <p className="text-xs font-medium text-slate-500">from 4:30 PM · Dr. Shah</p>
              </div>
            </div>
            <div className="absolute -bottom-5 right-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-800 shadow-xl sm:right-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                <Icon name="truck" className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-extrabold">Free medicine delivery</p>
                <p className="text-xs font-medium text-slate-500">above ₹499 · within 3 km</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="relative border-t border-white/15 bg-black/10">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/10 px-4 sm:px-6 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="px-4 py-6 text-center">
                <p className="text-2xl font-extrabold sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-[13px] font-medium text-teal-100/80">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CLINIC vs STORE ============ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">Two services, one promise</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Consult the doctor. Fill the prescription. Same place.
          </h2>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Clinic card */}
          <article className="group relative overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/70 ring-1 ring-slate-100">
            <div className="relative h-60 overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1400&auto=format&fit=crop"
                alt="Doctor reviewing reports on a tablet"
                width={1200}
                height={700}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-5 top-5 rounded-full bg-teal-600 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-lg">
                The Clinic
              </span>
            </div>
            <div className="p-7 sm:p-8">
              <h3 className="text-2xl font-extrabold text-slate-900">Shah Clinic — care by experienced doctors</h3>
              <p className="mt-3 leading-relaxed text-slate-600">
                General medicine, child care, diabetes &amp; BP care, vaccination and lab tests — with unhurried
                consultations where your questions are always welcome.
              </p>
              <ul className="mt-5 grid gap-2.5 text-[15px] font-medium text-slate-700 sm:grid-cols-2">
                {["Same-day appointments", "ECG & BP screening", "All vaccines available", "Same-day lab reports"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/contact" className="mt-7 inline-flex items-center gap-2 rounded-full bg-teal-600 px-6 py-3 font-bold text-white shadow-md shadow-teal-600/25 transition hover:bg-teal-700">
                Book a clinic visit <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </article>

          {/* Store card */}
          <article className="group relative overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/70 ring-1 ring-slate-100">
            <div className="relative h-60 overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1471864190281-a93a3070b6de?q=80&w=1400&auto=format&fit=crop"
                alt="Medical store shelves with medicines"
                width={1200}
                height={700}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-5 top-5 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-lg">
                Medical Store
              </span>
            </div>
            <div className="p-7 sm:p-8">
              <h3 className="text-2xl font-extrabold text-slate-900">Shah Medical Store — genuine medicines, always</h3>
              <p className="mt-3 leading-relaxed text-slate-600">
                5,000+ products from authorised distributors, a registered pharmacist on every shift, proper
                cold-chain storage and bills on every purchase.
              </p>
              <ul className="mt-5 grid gap-2.5 text-[15px] font-medium text-slate-700 sm:grid-cols-2">
                {["Registered pharmacist", "Expiry-checked stock", "Free home delivery ₹499+", "Upload prescription on WhatsApp"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <a href="#medical-store" className="mt-7 inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 font-bold text-white shadow-md transition hover:bg-teal-700">
                Browse the store <Icon name="arrow" className="h-4 w-4" />
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* ============ CLINIC SERVICES ============ */}
      <section id="clinic" className="scroll-mt-28 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">Clinic Services</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Complete care for every member of your family
              </h2>
            </div>
            <Link href="/about" className="inline-flex shrink-0 items-center gap-2 font-bold text-teal-700 hover:text-teal-800">
              More about us <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {clinicServices.map((s) => (
              <article key={s.title} className="group rounded-[1.75rem] border border-slate-100 bg-slate-50/60 p-7 transition hover:-translate-y-1 hover:border-teal-200 hover:bg-white hover:shadow-xl hover:shadow-teal-600/5">
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${s.color} text-white shadow-lg transition group-hover:scale-110`}>
                  <Icon name={s.icon} className="h-7 w-7" />
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-slate-900">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{s.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ MEDICAL STORE (interactive shop) ============ */}
      <StoreSection />

      {/* ============ WHY US + DOCTORS ============ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">Why Shah Clinic</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Healthcare that feels like family — because to us, it is.
            </h2>
            <div className="mt-9 grid gap-6 sm:grid-cols-2">
              {whyUs.map((w) => (
                <div key={w.title}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600/10 text-teal-700">
                    <Icon name={w.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="mt-3.5 font-extrabold text-slate-900">{w.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{w.desc}</p>
                </div>
              ))}
            </div>
            <Link href="/about" className="mt-9 inline-flex items-center gap-2 rounded-full border-2 border-teal-600 px-6 py-3 font-bold text-teal-700 transition hover:bg-teal-600 hover:text-white">
              Our story &amp; values <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {doctors.map((d) => (
              <article key={d.name} className="flex gap-5 rounded-[1.75rem] bg-white p-5 shadow-lg shadow-slate-200/60 ring-1 ring-slate-100 transition hover:shadow-xl sm:p-6">
                <Image src={d.img} alt={d.name} width={160} height={160} className="h-24 w-24 shrink-0 rounded-2xl object-cover sm:h-28 sm:w-28" />
                <div>
                  <h3 className="font-extrabold text-slate-900">{d.name}</h3>
                  <p className="text-sm font-semibold text-teal-700">{d.role}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    <Icon name="award" className="h-3.5 w-3.5" /> {d.exp}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{d.desc}</p>
                </div>
              </article>
            ))}
            <Link href="/about#doctors" className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-teal-300 bg-teal-50 py-4 font-bold text-teal-800 transition hover:bg-teal-100">
              Meet all our doctors <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="dot-pattern-dark bg-teal-50/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">Patient Stories</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Loved by the neighbourhood</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-[1.75rem] bg-white p-7 shadow-lg shadow-teal-900/5 ring-1 ring-teal-100">
                <span className="flex text-amber-400">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Icon key={i} name="star" className="h-4 w-4 fill-current" />
                  ))}
                </span>
                <blockquote className="mt-4 flex-1 leading-relaxed text-slate-700">“{t.text}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-emerald-500 text-sm font-extrabold text-white">
                    {t.initials}
                  </span>
                  <span>
                    <span className="block font-bold text-slate-900">{t.name}</span>
                    <span className="block text-xs font-medium text-slate-500">{t.meta}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-teal-700 to-emerald-600 px-7 py-14 text-center text-white shadow-2xl shadow-teal-700/25 sm:px-12">
          <div className="dot-pattern pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/15 ring-1 ring-white/25">
              <Icon name="calendar" className="h-8 w-8" />
            </span>
            <h2 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Book your visit in under a minute</h2>
            <p className="mt-3 leading-relaxed text-teal-50/90">
              Tell us who the appointment is for and when — we&rsquo;ll confirm on call. Medicine orders and
              prescription refills welcome too.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="rounded-full bg-white px-8 py-3.5 font-bold text-teal-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-50">
                Book Appointment
              </Link>
              <a href={site.phoneHref} className="flex items-center gap-2 rounded-full border border-white/50 px-8 py-3.5 font-bold transition hover:bg-white/10">
                <Icon name="phone" className="h-5 w-5" /> {site.phone}
              </a>
            </div>
            <p className="mt-5 text-sm text-teal-100/85">
              {site.address}, {site.city} · Clinic 9 AM–9 PM · Store till 10 PM
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
