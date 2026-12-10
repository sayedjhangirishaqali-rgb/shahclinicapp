import Image from "next/image";
import Link from "next/link";
import ContactForm from "../../components/ContactForm";
import Icon from "../../components/Icons";
import { site } from "../../components/site";

export const metadata = {
  title: "Contact Us",
  description:
    "Book a doctor appointment, order medicines, or ask anything — visit Shah Clinic & Medical Store, call us, or send a message and we will call you back within 15 minutes.",
};

const cards = [
  {
    icon: "pin",
    color: "bg-teal-600",
    title: "Visit the Clinic & Store",
    lines: [site.address, site.city],
    action: { label: "Get directions", href: "https://maps.google.com/?q=clinic+near+me" },
  },
  {
    icon: "phone",
    color: "bg-rose-500",
    title: "Call or WhatsApp",
    lines: [site.phone, "Appointment · Medicine orders · Emergency guidance"],
    action: { label: "Call now", href: site.phoneHref },
  },
  {
    icon: "mail",
    color: "bg-violet-600",
    title: "Email Us",
    lines: [site.email, "Reports, bills & general questions — reply within a day"],
    action: { label: "Write an email", href: site.emailHref },
  },
  {
    icon: "clock",
    color: "bg-amber-500",
    title: "Clinic Hours",
    lines: ["Mon–Sat: 9:00 AM – 9:00 PM", "Sunday: 10 AM – 2 PM · Store till 10 PM daily"],
    action: { label: "Book a visit", href: "#book" },
  },
];

const faqs = [
  {
    q: "Do I need an appointment, or can I walk in?",
    a: "Walk-ins are always welcome. Appointments simply save you waiting time — book online above or on call, and your slot is kept ready.",
  },
  {
    q: "Can I order medicines without visiting the store?",
    a: "Yes. Call or message us your medicine list. Prescription medicines need a valid prescription (photo on WhatsApp is fine). Orders above ₹499 are delivered free within 3 km.",
  },
  {
    q: "How do I get my lab reports?",
    a: "Most reports are ready the same evening. We send them on WhatsApp and keep a printed copy at the clinic you can collect anytime.",
  },
  {
    q: "What should I bring for my first visit?",
    a: "Previous reports, prescriptions and a list of medicines you currently take. For children, carry the vaccination card if you have one.",
  },
];

const departments = [
  { name: "General Physician — Dr. A. Rahman Shah", detail: "Fever, BP, diabetes, thyroid · Mon–Sat, 9 AM – 9 PM" },
  { name: "Pediatrics — Dr. Sara Khan", detail: "Child care & vaccination · Mon–Sat, 10 AM – 8 PM" },
  { name: "Diabetes & Lifestyle — Dr. Imran Sheikh", detail: "Sugar, BP & diet plans · Mon–Sat except Thu evening" },
  { name: "Medical Store — Registered Pharmacist", detail: "Medicines, devices & home delivery · All 7 days, 8 AM – 10 PM" },
];

export default function Contact() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-600 text-white">
        <div className="dot-pattern pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:py-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest ring-1 ring-white/25">
            <Icon name="phone" className="h-4 w-4" /> We usually reply within 15 minutes
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Talk to us — for appointments, medicines <span className="text-teal-200">&amp; anything health.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-teal-50/90">
            Book a doctor visit, order medicines for home delivery, or just ask a question. Whichever way you
            reach us, a real person from our team will respond.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#book" className="rounded-full bg-white px-7 py-3.5 font-bold text-teal-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-50">
              Book Appointment
            </a>
            <a href={site.phoneHref} className="flex items-center gap-2 rounded-full border border-white/50 px-7 py-3.5 font-bold transition hover:bg-white/10">
              <Icon name="phone" className="h-5 w-5" /> {site.phone}
            </a>
          </div>
        </div>
      </section>

      {/* Info cards */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <article key={c.title} className="group rounded-[1.75rem] bg-white p-7 shadow-lg shadow-slate-200/60 ring-1 ring-slate-100 transition hover:-translate-y-1 hover:shadow-xl">
              <span className={`flex h-13 w-13 items-center justify-center rounded-2xl ${c.color} p-3 text-white shadow-lg`}>
                <Icon name={c.icon} className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-extrabold text-slate-900">{c.title}</h2>
              {c.lines.map((l) => (
                <p key={l} className="mt-1 text-[15px] leading-relaxed text-slate-600">{l}</p>
              ))}
              <a href={c.action.href} target={c.action.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800">
                {c.action.label} <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </a>
            </article>
          ))}
        </div>

        {/* Emergency strip */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-[1.75rem] border border-red-100 bg-gradient-to-r from-red-50 to-rose-50 px-7 py-6 sm:flex-row">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500 text-white shadow-lg shadow-red-500/30">
              <Icon name="pulse" className="h-6 w-6" />
            </span>
            <div>
              <p className="font-extrabold text-red-900">Medical emergency or urgent worry?</p>
              <p className="text-sm text-red-800/80">Call us right away — we&rsquo;ll guide you on the phone and keep everything ready when you arrive.</p>
            </div>
          </div>
          <a href={site.phoneHref} className="shrink-0 rounded-full bg-red-600 px-6 py-3 font-bold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-700">
            Call {site.phone}
          </a>
        </div>
      </section>

      {/* Form + side info */}
      <section id="book" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
          <ContactForm />

          <div className="space-y-6">
            {/* Departments */}
            <div className="rounded-[2rem] bg-slate-900 p-7 text-white shadow-xl sm:p-8">
              <h2 className="flex items-center gap-2.5 text-lg font-extrabold">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300"><Icon name="users" className="h-5 w-5" /></span>
                Who to reach
              </h2>
              <ul className="mt-5 space-y-4">
                {departments.map((d) => (
                  <li key={d.name} className="border-b border-white/10 pb-4 last:border-0 last:pb-0">
                    <p className="font-bold">{d.name}</p>
                    <p className="mt-0.5 text-sm text-slate-300">{d.detail}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-2xl bg-white/[0.07] px-4 py-3 text-sm leading-relaxed text-teal-100/90 ring-1 ring-white/10">
                One number for everything: <a href={site.phoneHref} className="font-extrabold text-white hover:underline">{site.phone}</a> —
                tell us what you need and we&rsquo;ll connect you to the right person.
              </p>
            </div>

            {/* Hours + location mini card with image */}
            <div className="overflow-hidden rounded-[2rem] bg-white shadow-lg shadow-slate-200/70 ring-1 ring-slate-100">
              <div className="relative h-44">
                <Image
                  src="https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?q=80&w=1200&auto=format&fit=crop"
                  alt="Medicines at Shah Medical Store"
                  width={1200}
                  height={500}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-extrabold text-teal-800 shadow">
                  Clinic + Medical Store
                </span>
              </div>
              <div className="p-7">
                <h3 className="font-extrabold text-slate-900">Visit us</h3>
                <p className="mt-1.5 flex gap-2 text-[15px] text-slate-600">
                  <Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  {site.address}, {site.city}
                </p>
                <ul className="mt-4 space-y-2 text-[15px] text-slate-600">
                  {site.hours.map((h) => (
                    <li key={h.days} className="flex items-center justify-between gap-3 border-b border-dashed border-slate-100 pb-2 last:border-0">
                      <span className="font-semibold text-slate-800">{h.days}</span>
                      <span>{h.time}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/about" className="mt-4 inline-flex items-center gap-2 font-bold text-teal-700 hover:text-teal-800">
                  Know our story &amp; doctors <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="dot-pattern-dark bg-teal-50/70 py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">Good to Know</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Questions families often ask us</h2>
          </div>
          <div className="mt-10 space-y-4">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-3xl bg-white p-6 shadow-md shadow-teal-900/5 ring-1 ring-teal-100 open:shadow-lg sm:p-7" open={f.q === faqs[0].q}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-extrabold text-slate-900 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600/10 text-teal-700 transition group-open:rotate-45">
                    <span className="text-xl leading-none">+</span>
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center text-slate-600">
            Still unsure about something?{" "}
            <a href={site.phoneHref} className="font-bold text-teal-700 hover:underline">Call us at {site.phone}</a> — no question is too small.
          </p>
        </div>
      </section>
    </>
  );
}
