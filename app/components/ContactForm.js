"use client";

import { useState } from "react";
import Icon from "./Icons";
import { showSuccess } from "./swal";

const types = [
  { id: "appointment", label: "Doctor Appointment", icon: "calendar" },
  { id: "medicine", label: "Medicine Order", icon: "pill" },
  { id: "lab", label: "Lab Test Enquiry", icon: "flask" },
  { id: "other", label: "General Enquiry", icon: "mail" },
];

const doctorsList = ["Dr. A. Rahman Shah — General Physician", "Dr. Sara Khan — Pediatrics", "Dr. Imran Sheikh — Diabetes Care", "Any available doctor"];
const slots = ["9:00 – 10:00 AM", "10:00 – 12:00 PM", "12:00 – 2:00 PM", "4:00 – 6:00 PM", "6:00 – 8:00 PM", "8:00 – 9:00 PM"];
const services = ["Fever / Cold / Cough", "Child consultation", "BP / Diabetes check", "Vaccination", "Lab test (blood / sugar)", "Medicine refill / order", "Other — describe below"];

const inputCls =
  "w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-[15px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100";
const labelCls = "mb-1.5 block text-sm font-bold text-slate-700";

export default function ContactForm({ customer = null }) {
  const [type, setType] = useState("appointment");
  const [form, setForm] = useState({ name: "", phone: "", age: "", doctor: doctorsList[0], date: "", slot: slots[0], service: services[0], message: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState("");

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSendErr("");
    const errs = {};
    if (!form.name.trim()) errs.name = "Please enter the patient's name.";
    if (!/^[+\d][\d\s-]{9,14}$/.test(form.phone.trim())) errs.phone = "Enter a valid phone number (10 digits).";
    if (type === "appointment" && !form.date) errs.date = "Please pick a preferred date.";
    else if (type === "appointment" && form.date < new Date().toISOString().split("T")[0]) errs.date = "Please pick today or a future date.";
    if (form.message.trim().length > 0 && form.message.trim().length < 10) errs.message = "Please add a little more detail (min. 10 characters).";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    if (!customer?.email) {
      setSendErr("Please verify your email with OTP first, then send your message.");
      return;
    }

    setSending(true);
    try {
      const subject = `${types.find((t) => t.id === type)?.label || "Enquiry"} — ${form.service}`;
      const lines = [
        form.message.trim() || "(No extra details)",
        form.age ? `Age: ${form.age}` : "",
        type === "appointment" ? `Doctor: ${form.doctor}` : "",
        type === "appointment" && form.date ? `Preferred date: ${form.date} ${form.slot}` : "",
        `Phone: ${form.phone.trim()}`,
      ].filter(Boolean);
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: customer.email,
          phone: form.phone.trim(),
          subject,
          type,
          message: lines.join("\n"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setSendErr(data.error || "Could not send your message. Please try again.");
        return;
      }
      setReference(`SC-${Math.floor(1000 + Math.random() * 9000)}`);
      setSubmitted(true);
      showSuccess(
        "Request received!",
        `Thank you, ${form.name.trim().split(" ")[0]}. We will call ${form.phone.trim()} shortly to confirm.`
      );
    } catch {
      setSendErr("Could not reach the server. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-center shadow-2xl shadow-teal-900/10 sm:p-10">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-emerald-400 text-white shadow-lg shadow-teal-500/30">
          <Icon name="check" className="h-10 w-10" />
        </span>
        <h3 className="mt-6 text-2xl font-extrabold text-slate-900">Thank you, {form.name.split(" ")[0]}!</h3>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
          Your {types.find((t) => t.id === type)?.label.toLowerCase()} request has been received.
          {type === "appointment" ? (
            <>
              {" "}We&rsquo;ll call <strong className="text-slate-800">{form.phone}</strong> shortly to confirm your slot
              {form.date ? <> on <strong className="text-slate-800">{form.date}</strong></> : null} ({form.slot}).
            </>
          ) : (
            <>
              {" "}Our team will call <strong className="text-slate-800">{form.phone}</strong> shortly to help you.
            </>
          )}
        </p>
        <div className="mx-auto mt-6 max-w-md rounded-2xl bg-teal-50 px-5 py-4 text-left text-sm leading-relaxed text-teal-900">
          <p><strong>Reference:</strong> {reference}</p>
          <p><strong>Service:</strong> {form.service}</p>
          {type === "appointment" && <p><strong>Doctor:</strong> {form.doctor}</p>}
          <p><strong>Please bring:</strong> previous reports / prescriptions, if any.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setForm({ name: "", phone: "", age: "", doctor: doctorsList[0], date: "", slot: slots[0], service: services[0], message: "" });
          }}
          className="mt-7 rounded-full bg-slate-900 px-7 py-3 font-bold text-white transition hover:bg-teal-700"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-[2rem] bg-white p-6 shadow-2xl shadow-teal-900/10 sm:p-9">
      <h2 className="text-2xl font-extrabold text-slate-900">Book / Enquire</h2>
      <p className="mt-1 text-sm text-slate-500">Fill this in — we usually call back within 15 minutes during clinic hours.</p>

      {/* Type selector */}
      <div className="mt-6">
        <span className={labelCls}>I need help with</span>
        <div className="grid grid-cols-2 gap-2.5">
          {types.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setType(t.id)}
              className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition ${
                type === t.id
                  ? "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-600/25"
                  : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-teal-300 hover:bg-teal-50"
              }`}
            >
              <Icon name={t.icon} className="h-5 w-5 shrink-0" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelCls}>Patient / Your name *</label>
          <input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Fatima Sheikh" className={inputCls} />
          {errors.name && <p className="mt-1.5 text-[13px] font-semibold text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="phone" className={labelCls}>Mobile number *</label>
          <input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="10-digit mobile number" inputMode="tel" className={inputCls} />
          {errors.phone && <p className="mt-1.5 text-[13px] font-semibold text-red-600">{errors.phone}</p>}
        </div>
        <div>
          <label htmlFor="age" className={labelCls}>Age (optional)</label>
          <input id="age" value={form.age} onChange={(e) => set("age", e.target.value)} placeholder="e.g. 34" inputMode="numeric" className={inputCls} />
        </div>
        <div>
          <label htmlFor="service" className={labelCls}>Service needed</label>
          <select id="service" value={form.service} onChange={(e) => set("service", e.target.value)} className={inputCls}>
            {services.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {type === "appointment" && (
        <div className="mt-5 grid gap-4 rounded-3xl border border-teal-100 bg-teal-50/60 p-5 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label htmlFor="doctor" className={labelCls}>Preferred doctor</label>
            <select id="doctor" value={form.doctor} onChange={(e) => set("doctor", e.target.value)} className={inputCls}>
              {doctorsList.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="date" className={labelCls}>Preferred date *</label>
            <input id="date" type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={inputCls} />
            {errors.date && <p className="mt-1.5 text-[13px] font-semibold text-red-600">{errors.date}</p>}
          </div>
          <div>
            <label htmlFor="slot" className={labelCls}>Time slot</label>
            <select id="slot" value={form.slot} onChange={(e) => set("slot", e.target.value)} className={inputCls}>
              {slots.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="mt-5">
        <label htmlFor="message" className={labelCls}>Describe your problem / medicine list</label>
        <textarea
          id="message"
          rows={4}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder="Briefly describe symptoms, or list the medicines you need (with strength)…"
          className={`${inputCls} resize-none`}
        />
        {errors.message && <p className="mt-1.5 text-[13px] font-semibold text-red-600">{errors.message}</p>}
        <p className="mt-1.5 text-xs text-slate-400">For medicine orders, our pharmacist may ask for a prescription photo on call/WhatsApp.</p>
      </div>

      {sendErr && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {sendErr}
        </div>
      )}
      <button
        type="submit"
        disabled={sending}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-teal-600/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-teal-600/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {sending ? (
          <>
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Sending…
          </>
        ) : (
          <>
            <Icon name="calendar" className="h-5 w-5" />
            {type === "appointment" ? "Request Appointment" : type === "medicine" ? "Send Medicine Request" : "Send Enquiry"}
          </>
        )}
      </button>
      <p className="mt-3 text-center text-[13px] text-slate-400">
        Prefer to talk? <a href="tel:+923001234567" className="font-bold text-teal-700 hover:underline">Call {`+92 300 1234567`}</a> — we&rsquo;re happy to book for you.
      </p>
    </form>
  );
}
