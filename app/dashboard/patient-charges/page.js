"use client";
"use no memo";

import { useEffect, useState } from "react";
import Icon from "../../components/Icons";
import { confirmDelete, toastSuccess } from "../../components/swal";
import { BillModal, PaymentModal, paymentMethods, todayISO } from "../components/invoice-ui";
import { formatDate, money, useStore } from "../components/store";
import { EmptyState, Field, FormErr, GhostBtn, IconAction, Modal, PageHeader, PrimaryBtn, SearchBar, StatusBadge, inputCls, tdCls, thCls } from "../components/ui";

const tabs = ["All", "Paid", "Partial", "Unpaid"];
const serviceSuggestions = [
  "Consultation — General Physician",
  "Consultation — Pediatrics",
  "Consultation — Diabetes Review",
  "Lab Test — Blood Sugar (HbA1c)",
  "Lab Test — CBC",
  "Vaccination",
  "ECG / BP Screening",
  "Procedure / Dressing",
  "Other Service",
];
const doctorsList = ["Dr. A. Rahman Shah", "Dr. Sara Khan", "Dr. Imran Sheikh"];

export default function PatientChargesPage() {
  const { data, createPatientCharge, deleteInvoice } = useStore();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("All");
  const [modal, setModal] = useState(false);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [billId, setBillId] = useState(null);
  const [payId, setPayId] = useState(null);
  const [preselectPatient, setPreselectPatient] = useState("");

  const [form, setForm] = useState({ patientId: "", date: "", service: serviceSuggestions[0], doctor: doctorsList[0], amount: "", paidNow: "", method: "Cash", note: "" });

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const q = new URLSearchParams(window.location.search).get("patient");
        if (q) setPreselectPatient(q);
      } catch {
        /* ignore */
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const openNew = () => {
    setErr("");
    const pid = preselectPatient || data.patients[0]?.id || "";
    const patient = data.patients.find((p) => p.id === pid);
    setForm({
      patientId: pid,
      date: todayISO(),
      service: serviceSuggestions[0],
      doctor: patient?.doctor && doctorsList.includes(patient.doctor) ? patient.doctor : doctorsList[0],
      amount: patient ? String(patient.fee || "") : "",
      paidNow: "",
      method: "Cash",
      note: "",
    });
    setModal(true);
  };

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const pickPatient = (id) => {
    const patient = data.patients.find((p) => p.id === id);
    setForm((f) => ({
      ...f,
      patientId: id,
      doctor: patient?.doctor && doctorsList.includes(patient.doctor) ? patient.doctor : f.doctor,
      amount: patient ? String(patient.fee || f.amount || "") : f.amount,
    }));
  };

  const total = Math.max(Number(form.amount || 0), 0);
  const paidNum = Math.min(Math.max(Number(form.paidNow || 0), 0), total);
  const dueAfter = total - paidNum;

  const submit = (e) => {
    e.preventDefault();
    if (!form.patientId) return setErr("Please select a patient.");
    if (!form.date) return setErr("Please pick the charge date.");
    if (!form.service.trim()) return setErr("Please enter the service / charge detail.");
    if (!(Number(form.amount) > 0)) return setErr("Enter a valid charge amount.");
    if (Number(form.paidNow || 0) > total) return setErr(`Paid amount cannot exceed charge (${money(total)}).`);
    createPatientCharge({
      patientId: form.patientId,
      date: form.date,
      service: form.service.trim(),
      doctor: form.doctor,
      amount: total,
      paidNow: paidNum,
      method: form.method,
      note: form.note,
    });
    setNotice(
      dueAfter > 0
        ? `Patient bill created with ${money(dueAfter)} unpaid — pay later anytime from this page.`
        : "Patient bill created and fully paid."
    );
    setModal(false);
    toastSuccess("Patient bill created", dueAfter > 0 ? `${money(dueAfter)} unpaid — pay later from this page.` : "Bill fully paid.");
  };

  const filtered = data.patientCharges.filter(
    (c) =>
      (tab === "All" || c.status === tab) &&
      (c.id.toLowerCase().includes(query.toLowerCase()) ||
        c.patientName.toLowerCase().includes(query.toLowerCase()) ||
        c.patientId.toLowerCase().includes(query.toLowerCase()) ||
        c.service.toLowerCase().includes(query.toLowerCase()))
  );

  const bill = billId ? data.patientCharges.find((c) => c.id === billId) : null;
  const payInvoice = payId ? data.patientCharges.find((c) => c.id === payId) : null;

  const remove = async (c) => {
    if (await confirmDelete(`Delete patient bill ${c.id}?`, `Bill for ${c.patientName} (${money(c.total ?? c.amount)}) will be permanently removed.`)) {
      deleteInvoice("patientCharges", c.id);
      setNotice(`Patient bill ${c.id} deleted.`);
      toastSuccess("Bill deleted", `${c.id} removed.`);
    }
  };

  return (
    <div>
      <PageHeader title="Patient Charges" subtitle="Consultation, lab, vaccination and procedure charges for patients. Create a bill now — pay fully, partly, or leave it unpaid and collect later.">
        <PrimaryBtn onClick={openNew}><Icon name="plus" className="h-4 w-4" /> New Patient Bill</PrimaryBtn>
      </PageHeader>

      {notice && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-violet-50 px-5 py-3.5 text-sm font-semibold text-violet-900">
          <span className="flex items-center gap-2.5"><Icon name="check" className="h-5 w-5 shrink-0 text-violet-600" /> {notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss" className="text-violet-600 hover:text-violet-900"><Icon name="x" className="h-4.5 w-4.5" /></button>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search bill no., patient or service…" />
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${tab === t ? "bg-slate-900 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-teal-300"}`}
            >
              {t} <span className={tab === t ? "text-teal-300" : "text-slate-400"}>({t === "All" ? data.patientCharges.length : data.patientCharges.filter((c) => c.status === t).length})</span>
            </button>
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-400">
          Total charges {money(filtered.reduce((s, x) => s + (x.total ?? x.amount), 0))} · Due {money(filtered.reduce((s, x) => s + x.due, 0))}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="receipt" title="No patient bills found" desc="Create a patient charge bill for consultation, lab test, vaccination or any service.">
          <PrimaryBtn onClick={openNew}><Icon name="plus" className="h-4 w-4" /> New Patient Bill</PrimaryBtn>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[940px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>Bill</th>
                <th className={thCls}>Patient</th>
                <th className={thCls}>Service &amp; Doctor</th>
                <th className={thCls}>Amount</th>
                <th className={thCls}>Paid / Due</th>
                <th className={thCls}>Status</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="transition hover:bg-teal-50/50">
                  <td className={tdCls}>
                    <span className="font-extrabold text-slate-900">{c.id}</span>
                    <span className="block text-xs font-medium text-slate-400">{formatDate(c.date)}</span>
                  </td>
                  <td className={tdCls}>
                    <span className="font-bold text-slate-900">{c.patientName}</span>
                    <span className="block text-xs font-medium text-slate-400">{c.patientId}</span>
                  </td>
                  <td className={tdCls}>
                    <span className="font-semibold text-slate-800">{c.service}</span>
                    <span className="block text-sm text-slate-500">{c.doctor}</span>
                  </td>
                  <td className={`${tdCls} font-extrabold text-slate-900`}>{money(c.total ?? c.amount)}</td>
                  <td className={tdCls}>
                    <span className="font-semibold text-emerald-700">{money(c.paid)} paid</span>
                    {c.due > 0 && <span className="block font-bold text-red-600">{money(c.due)} due</span>}
                  </td>
                  <td className={tdCls}><StatusBadge status={c.status} /></td>
                  <td className={tdCls}>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button type="button" onClick={() => setBillId(c.id)} className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700">
                        <Icon name="receipt" className="h-3.5 w-3.5" /> Bill
                      </button>
                      {c.due > 0 && (
                        <button type="button" onClick={() => setPayId(c.id)} className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700">
                          <Icon name="wallet" className="h-3.5 w-3.5" /> Pay Now
                        </button>
                      )}
                      <IconAction icon="trash" label={`Delete ${c.id}`} danger onClick={() => remove(c)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title="New Patient Charge Bill" subtitle="Leave Paid Now empty for an unpaid bill — collect the dues later from this page." onClose={() => setModal(false)}>
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Patient *">
                <select value={form.patientId} onChange={(e) => pickPatient(e.target.value)} className={inputCls}>
                  <option value="">Select patient…</option>
                  {data.patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.id}) — {formatDate(p.date)} {p.time}</option>
                  ))}
                </select>
              </Field>
              <Field label="Charge Date *">
                <input type="date" value={form.date} onChange={(e) => setF("date", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Service / Charge Detail *" span>
                <input
                  list="charge-services"
                  value={form.service}
                  onChange={(e) => setF("service", e.target.value)}
                  placeholder="e.g. Consultation — General Physician"
                  className={inputCls}
                />
                <datalist id="charge-services">
                  {serviceSuggestions.map((s) => <option key={s} value={s} />)}
                </datalist>
              </Field>
              <Field label="Doctor">
                <select value={form.doctor} onChange={(e) => setF("doctor", e.target.value)} className={inputCls}>
                  {doctorsList.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </Field>
              <Field label="Charge Amount (Rs.) *">
                <input type="number" min="0" step="any" value={form.amount} onChange={(e) => setF("amount", e.target.value)} placeholder="300" className={inputCls} />
              </Field>
              <Field label="Paid Now (Rs.)">
                <input type="number" min="0" step="any" value={form.paidNow} onChange={(e) => setF("paidNow", e.target.value)} placeholder="Leave 0 for unpaid bill" className={inputCls} />
              </Field>
              <Field label="Payment Method">
                <select value={form.method} onChange={(e) => setF("method", e.target.value)} className={inputCls}>
                  {[...paymentMethods, "Credit"].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </Field>
              <Field label="Note (optional)" span>
                <input value={form.note} onChange={(e) => setF("note", e.target.value)} placeholder="e.g. Will pay on next visit" className={inputCls} />
              </Field>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-slate-50 px-4 py-3"><p className="text-[11px] font-extrabold uppercase text-slate-400">Charge</p><p className="mt-0.5 font-extrabold text-slate-900">{money(total)}</p></div>
              <div className="rounded-2xl bg-emerald-50 px-4 py-3"><p className="text-[11px] font-extrabold uppercase text-emerald-600">Paid Now</p><p className="mt-0.5 font-extrabold text-emerald-700">{money(paidNum)}</p></div>
              <div className={`rounded-2xl px-4 py-3 ${dueAfter > 0 ? "bg-red-50" : "bg-emerald-50"}`}>
                <p className={`text-[11px] font-extrabold uppercase ${dueAfter > 0 ? "text-red-500" : "text-emerald-600"}`}>{dueAfter > 0 ? "Unpaid" : "Fully Paid"}</p>
                <p className={`mt-0.5 font-extrabold ${dueAfter > 0 ? "text-red-600" : "text-emerald-700"}`}>{money(dueAfter)}</p>
              </div>
            </div>

            <FormErr>{err}</FormErr>
            <div className="mt-6 flex justify-end gap-2">
              <GhostBtn onClick={() => setModal(false)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Icon name="receipt" className="h-4 w-4" /> Create Patient Bill</PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}

      {bill && <BillModal kind="patientCharge" invoice={bill} onClose={() => setBillId(null)} />}
      {payInvoice && (
        <PaymentModal collection="patientCharges" invoice={payInvoice} partyLabel="Patient" onClose={() => setPayId(null)} />
      )}
    </div>
  );
}

