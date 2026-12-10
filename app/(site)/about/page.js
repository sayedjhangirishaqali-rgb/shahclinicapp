import Image from "next/image";
import Link from "next/link";
import Icon from "../../components/Icons";
import { doctors, site } from "../../components/site";

export const metadata = {
  title: "About Us",
  description:
    "Since 2001, Shah Clinic & Medical Store has cared for generations of families with honest doctors, genuine medicines and one simple promise — your health first.",
};

const values = [
  { icon: "heart", title: "Patient first, always", desc: "We explain every diagnosis and medicine in simple language. You leave knowing your treatment — not just holding a prescription." },
  { icon: "shield", title: "Honest & genuine", desc: "No unnecessary tests, no duplicate brands pushed for commission. Every medicine is batch-checked and billed with MRP." },
  { icon: "users", title: "One family doctor for all", desc: "We maintain your family's health records across generations, so care is personal, continuous and safe." },
  { icon: "clock", title: "There when you need us", desc: "Open 7 days a week, late evenings included — because illness rarely waits for a convenient hour." },
];

const timeline = [
  { year: "2001", title: "A humble start", desc: "Dr. A. Rahman Shah opens a small 2-room clinic with one promise: treat every patient like family." },
  { year: "2007", title: "The medical store opens", desc: "Shah Medical Store launches next door so patients can fill prescriptions in minutes, with a registered pharmacist on duty." },
  { year: "2014", title: "Complete family care", desc: "Pediatrics, vaccination and preventive health checks added. Lab collection starts inside the clinic." },
  { year: "2021", title: "50,000 patients & counting", desc: "Home delivery of medicines begins, and the clinic crosses 50,000 patients — most of them neighbours who became family." },
  { year: "Today", title: "Still the same promise", desc: "New doctors, modern equipment, same values: honest advice, genuine medicines, unhurried care." },
];

const facilities = [
  { icon: "stethoscope", label: "3 consultation rooms" },
  { icon: "flask", label: "In-house lab collection" },
  { icon: "syringe", label: "Vaccination with cold-chain storage" },
  { icon: "pulse", label: "ECG & BP screening" },
  { icon: "pill", label: "5,000+ medicines in stock" },
  { icon: "truck", label: "Home delivery within 3 km" },
];

export default function About() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-600 text-white">
        <div className="dot-pattern pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-teal-200">About Us · Since 2001</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            One neighbourhood. One clinic. <span className="text-teal-200">25 years of trust.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-teal-50/90">
            Shah Clinic &amp; Medical Store began as a small two-room clinic. Today we are a complete family
            healthcare place — doctors you know by name, and a medical store you can trust blindly.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-bold">
            <span className="rounded-full bg-white/15 px-4 py-2 ring-1 ring-white/25">25+ years</span>
            <span className="rounded-full bg-white/15 px-4 py-2 ring-1 ring-white/25">50,000+ patients</span>
            <span className="rounded-full bg-white/15 px-4 py-2 ring-1 ring-white/25">3 specialist doctors</span>
            <span className="rounded-full bg-white/15 px-4 py-2 ring-1 ring-white/25">Open 7 days</span>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] shadow-2xl shadow-teal-900/15">
              <Image
                src="https://images.unsplash.com/photo-1584515933487-779824d29309?q=80&w=1400&auto=format&fit=crop"
                alt="Doctor speaking with a patient at Shah Clinic"
                width={1200}
                height={900}
                className="h-[440px] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-6 rounded-3xl bg-slate-900 px-6 py-5 text-white shadow-xl">
              <p className="text-3xl font-extrabold text-teal-300">2001</p>
              <p className="text-sm text-slate-300">Founded by Dr. A. Rahman Shah</p>
            </div>
          </div>

          <div className="pt-6 lg:pt-0">
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">Our Story</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              It started with a simple belief: good healthcare begins with listening.
            </h2>
            <div className="mt-5 space-y-4 leading-relaxed text-slate-600">
              <p>
                When Dr. Shah opened this clinic in 2001, big hospitals were far away and too expensive for most
                families. He wanted one place where neighbours could walk in, be heard properly, and get honest
                treatment — without fear of a big bill.
              </p>
              <p>
                In 2007, families kept asking where to buy medicines they could trust. So we opened Shah Medical
                Store right next door — same family, same promise. Today, three doctors, a registered pharmacist,
                and a small caring team look after your whole family&rsquo;s health.
              </p>
              <p className="font-medium text-slate-800">
                Many of our first patients now bring their grandchildren. That trust is our real qualification.
              </p>
            </div>
            <blockquote className="mt-7 border-l-4 border-teal-600 bg-teal-50 px-6 py-5 rounded-r-3xl">
              <p className="font-semibold italic leading-relaxed text-teal-900">
                “Treat the patient, not just the disease. If you listen well and prescribe honestly, people will
                trust you for a lifetime.”
              </p>
              <cite className="mt-3 block text-sm font-bold not-italic text-teal-700">
                — Dr. A. Rahman Shah, Founder
              </cite>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Mission / Vision */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          <article className="rounded-[2rem] bg-gradient-to-br from-teal-700 to-emerald-600 p-8 text-white shadow-xl shadow-teal-700/20">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><Icon name="cross" className="h-6 w-6" /></span>
            <h3 className="mt-5 text-xl font-extrabold">Our Mission</h3>
            <p className="mt-2 leading-relaxed text-teal-50/90">
              To make quality, affordable healthcare and genuine medicines available to every family in our
              neighbourhood — with honesty in every consultation and every bill.
            </p>
          </article>
          <article className="rounded-[2rem] bg-white p-8 shadow-lg shadow-slate-200/70 ring-1 ring-slate-100">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600/10 text-teal-700"><Icon name="heart" className="h-6 w-6" /></span>
            <h3 className="mt-5 text-xl font-extrabold text-slate-900">Our Vision</h3>
            <p className="mt-2 leading-relaxed text-slate-600">
              A healthier community where families never delay care because of cost or distance — and where the
              family doctor knows your history, your habits and your worries.
            </p>
          </article>
          <article className="rounded-[2rem] bg-white p-8 shadow-lg shadow-slate-200/70 ring-1 ring-slate-100">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600/10 text-teal-700"><Icon name="users" className="h-6 w-6" /></span>
            <h3 className="mt-5 text-xl font-extrabold text-slate-900">Our Promise</h3>
            <p className="mt-2 leading-relaxed text-slate-600">
              No unnecessary tests. No duplicate medicines. Clear explanations, fair prices and a phone call
              answered with care — every single time.
            </p>
          </article>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">What We Stand For</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Values we practice, not just preach</h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <article key={v.title} className="rounded-[1.75rem] border border-slate-100 bg-slate-50/60 p-7 transition hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-teal-600/5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/25">
                  <Icon name={v.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-extrabold text-slate-900">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{v.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors */}
      <section id="doctors" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">Meet Our Doctors</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Faces you will know — doctors you can trust</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {doctors.map((d) => (
            <article key={d.name} className="group overflow-hidden rounded-[2rem] bg-white shadow-lg shadow-slate-200/70 ring-1 ring-slate-100 transition hover:-translate-y-1 hover:shadow-2xl">
              <div className="relative h-72 overflow-hidden">
                <Image src={d.img} alt={d.name} width={800} height={600} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-extrabold text-teal-800 shadow">
                  <Icon name="award" className="h-3.5 w-3.5" /> {d.exp}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-extrabold text-slate-900">{d.name}</h3>
                <p className="text-sm font-semibold text-teal-700">{d.role}</p>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">{d.desc}</p>
                <Link href="/contact" className="mt-5 inline-flex items-center gap-2 font-bold text-teal-700 hover:text-teal-800">
                  Book with {d.name.split(" ")[1]} <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Facilities */}
        <div className="mt-14 rounded-[2rem] bg-teal-950 px-7 py-10 text-white sm:px-10">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-teal-300">Inside Shah Clinic &amp; Store</p>
              <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">Everything your family needs, in one place</h3>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-teal-100/80">
              Clean, calm and well-equipped — so your visit feels comfortable, not clinical.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map((f) => (
              <div key={f.label} className="flex items-center gap-3.5 rounded-2xl bg-white/[0.07] px-5 py-4 ring-1 ring-white/10">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-400/20 text-teal-200">
                  <Icon name={f.icon} className="h-5 w-5" />
                </span>
                <span className="font-semibold">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-teal-600">Our Journey</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Milestones along the way</h2>
          </div>
          <ol className="relative mt-14 space-y-10 border-l-2 border-teal-100 pl-8 sm:pl-12">
            {timeline.map((t) => (
              <li key={t.year} className="relative">
                <span className="absolute -left-[43px] top-1 flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-white shadow-md shadow-teal-600/30 ring-4 ring-white sm:-left-[59px]">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                <p className="text-sm font-extrabold uppercase tracking-widest text-teal-600">{t.year}</p>
                <h3 className="mt-1 text-lg font-extrabold text-slate-900">{t.title}</h3>
                <p className="mt-1 max-w-2xl leading-relaxed text-slate-600">{t.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-teal-700 to-emerald-600 px-7 py-14 text-center text-white shadow-2xl shadow-teal-700/25 sm:px-12">
          <div className="dot-pattern pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Become part of our family of patients</h2>
            <p className="mt-3 leading-relaxed text-teal-50/90">
              Walk in for a consultation, or stop by the medical store — we&rsquo;ll take care of the rest.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="rounded-full bg-white px-8 py-3.5 font-bold text-teal-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-50">
                Book Appointment
              </Link>
              <a href={site.phoneHref} className="flex items-center gap-2 rounded-full border border-white/50 px-8 py-3.5 font-bold transition hover:bg-white/10">
                <Icon name="phone" className="h-5 w-5" /> {site.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
