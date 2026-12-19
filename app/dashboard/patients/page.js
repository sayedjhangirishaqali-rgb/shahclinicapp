"use client";
"use no memo";

import Link from "next/link";
import { useState } from "react";
import Icon from "../../components/Icons";
import { confirmDelete, toastSuccess } from "../../components/swal";
import { DEMO_TODAY, formatDate, money, patientDue, useStore } from "../components/store";
import { EmptyState, Field, FormErr, GhostBtn, IconAction, Modal, PageHeader, PrimaryBtn, SearchBar, StatusBadge, inputCls, tdCls, thCls } from "../components/ui";

const doctorsList = ["Dr. A. Rahman Shah", "Dr. Sara Khan", "Dr. Imran Sheikh"];
const statuses = ["Booked", "Arrived", "Done", "Cancelled"];
const timeSlots = [];
for (let h = 9; h <= 20; h++) {
  const hr12 = h > 12 ? h - 12 : h;
  timeSlots.push(`${hr12}:00 ${h >= 12 ? "PM" : "AM"}`);
  timeSlots.push(`${hr12}:30 ${h >= 12 ? "PM" : "AM"}`);
}
timeSlots.push("9:00 PM");

const blank = { id: "", name: "", phone: "", age: "", gender: "Female", doctor: doctorsList[0], date: DEMO_TODAY, time: "10:00 AM", reason: "", fee: 300, status: "Booked" };

const tabs = ["All", "Today", "Upcoming", "Past"];

export default function PatientsPage() {
  const { data, savePatient, deletePatient } = useStore();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("All");
  const [modal, setModal] = useState(null);
  const [err, setErr] = useState("");

  const inTab = (p) => {
    if (tab === "Today") return p.date === DEMO_TODAY;
    if (tab === "Upcoming") return p.date > DEMO_TODAY;
    if (tab === "Past") return p.date < DEMO_TODAY;
    return true;
  };

  const filtered = data.patients
    .filter((p) => {
      const q = query.toLowerCase();
      return (
        inTab(p) &&
        (p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || (p.doctor || "").toLowerCase().includes(q) || (p.reason || "").toLowerCase().includes(q))
      );
    })
    .slice()
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const counts = {
    All: data.patients.length,
    Today: data.patients.filter((p) => p.date === DEMO_TODAY).length,
    Upcoming: data.patients.filter((p) => p.date > DEMO_TODAY).length,
    Past: data.patients.filter((p) => p.date < DEMO_TODAY).length,
  };

  const openAdd = () => { setErr(""); setModal({ ...blank }); };
  const openEdit = (p) => { setErr(""); setModal({ ...p }); };

  const submit = (e) => {
    e.preventDefault();
    if (!modal.name.trim()) return setErr("Patient name is required.");
    if (!modal.date) return setErr("Appointment date is required.");
    if (!modal.time) return setErr("Appointment time is required.");
    if (Number(modal.fee) < 0) return setErr("Charges cannot be negative.");
    const isEdit = Boolean(modal?.id);
    const patientName = modal?.name?.trim() || "";
    const appointmentDate = modal?.date || "";
    const appointmentTime = modal?.time || "";
    const doctorName = modal?.doctor || "";
    savePatient({
      id: modal?.id || "",
      name: patientName,
      phone: (modal?.phone || "").trim(),
      age: modal?.age || "",
      gender: modal?.gender || "Female",
      doctor: doctorName,
      date: appointmentDate,
      time: appointmentTime,
      reason: (modal?.reason || "").trim(),
      fee: Number(modal?.fee || 0),
      status: modal?.status || "Booked",
    });
    setModal(null);
    toastSuccess(
      isEdit ? "Appointment updated" : "Appointment booked",
      `${patientName} · ${formatDate(appointmentDate)} at ${appointmentTime} with ${doctorName}.`
    );
  };

  const changeStatus = (p, status) => {
    savePatient({ ...p, status });
    toastSuccess("Status updated", `${p.name} is now "${status}".`);
  };
  const remove = async (p) => {
    if (await confirmDelete(`Delete "${p.name}"?`, `Patient ${p.id} and their appointment (${formatDate(p.date)}, ${p.time}) will be removed.`)) {
      deletePatient(p.id);
      toastSuccess("Patient deleted", `"${p.name}" removed.`);
    }
  };

  return (
    <div>
      <PageHeader title="Patients & Appointments" subtitle="Patient name, appointment timing (date + time), doctor, problem details and consultation charges — all in one place.">
        <PrimaryBtn onClick={openAdd}><Icon name="plus" className="h-4 w-4" /> Book Appointment</PrimaryBtn>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search patient, ID, doctor or problem…" />
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${tab === t ? "bg-slate-900 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-teal-300"}`}
            >
              {t} <span className={tab === t ? "text-teal-300" : "text-slate-400"}>({counts[t]})</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="calendar" title="No patients found" desc="No appointments match this filter. Book a new appointment to get started.">
          <PrimaryBtn onClick={openAdd}><Icon name="plus" className="h-4 w-4" /> Book Appointment</PrimaryBtn>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[980px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>Appointment Timing</th>
                <th className={thCls}>Patient (ID)</th>
                <th className={thCls}>Doctor &amp; Details</th>
                <th className={thCls}>Charges</th>
                <th className={thCls}>Status</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {filtered.map((p) => {
                 if (!p) return null;
                const due = patientDue(data, p.id);
                return (
                  <tr key={p.id} className="transition hover:bg-teal-50/50">
                    <td className={tdCls}>
                      <span className="font-extrabold text-teal-700">{p.time}</span>
                      <span className="block text-sm font-semibold text-slate-600">{formatDate(p.date)}{p.date === DEMO_TODAY ? " · Today" : ""}</span>
                    </td>
                    <td className={tdCls}>
                      <span className="font-bold text-slate-900">{p.name}</span>
                      <span className="block text-xs font-medium text-slate-400">
                        {p.id}{p.age ? ` · ${p.age} yrs` : ""}{p.gender ? ` · ${p.gender}` : ""}{p.phone ? ` · ${p.phone}` : ""}
                      </span>
                    </td>
                    <td className={tdCls}>
                      <span className="font-semibold text-slate-800">{p.doctor}</span>
                      <span className="block max-w-[280px] truncate text-sm text-slate-500">{p.reason || "—"}</span>
                    </td>
                    <td className={tdCls}>
                      <span className="font-extrabold text-slate-900">{money(p.fee)}</span>
                      <span className="block text-xs font-semibold">
                        {due > 0 ? <span className="text-red-600">{money(due)} due</span> : <span className="text-emerald-600">No dues</span>}
                      </span>
                    </td>
                    <td className={tdCls}>
                      <div className="flex flex-col items-start gap-1.5">
                        <StatusBadge status={p.status} />
                        <select
                          value={p.status}
                          onChange={(e) => changeStatus(p, e.target.value)}
                          aria-label={`Change status for ${p.name}`}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-600 outline-none focus:border-teal-500"
                        >
                          {statuses.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className={tdCls}>
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        <Link href={`/dashboard/patient-charges?patient=${p.id}`} className="mr-1 rounded-full bg-violet-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-violet-700">
                          Charge Bill
                        </Link>
                        <IconAction icon="edit" label={`Edit ${p.name}`} onClick={() => openEdit(p)} />
                        <IconAction icon="trash" label={`Delete ${p.name}`} danger onClick={() => remove(p)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal.id ? `Edit Appointment — ${modal.id}` : "Book New Appointment"} subtitle="Patient name, timing, doctor, problem details and charges." onClose={() => setModal(null)} wide>
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Patient Name *">
                <input value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} placeholder="e.g. Fatima Sheikh" className={inputCls} autoFocus />
              </Field>
              <Field label="Patient ID">
                <input value={modal.id || "Auto-generated (PAT-xxx)"} disabled className={`${inputCls} bg-slate-50 font-mono text-slate-400`} />
              </Field>
              <Field label="Phone">
                <input value={modal.phone} onChange={(e) => setModal({ ...modal, phone: e.target.value })} placeholder="98XXX XXXXX" className={inputCls} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Age">
                  <input value={modal.age} onChange={(e) => setModal({ ...modal, age: e.target.value })} placeholder="e.g. 34" inputMode="numeric" className={inputCls} />
                </Field>
                <Field label="Gender">
                  <select value={modal.gender} onChange={(e) => setModal({ ...modal, gender: e.target.value })} className={inputCls}>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                </Field>
              </div>
              <Field label="Doctor">
                <select value={modal.doctor} onChange={(e) => setModal({ ...modal, doctor: e.target.value })} className={inputCls}>
                  {doctorsList.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Timing — Date *">
                  <input type="date" value={modal.date} onChange={(e) => setModal({ ...modal, date: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Timing — Time *">
                  <select value={modal.time} onChange={(e) => setModal({ ...modal, time: e.target.value })} className={inputCls}>
                    {[...new Set([modal.time, ...timeSlots])].filter(Boolean).map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Consultation Charges (Rs.) *">
                <input type="number" min="0" step="any" value={modal.fee} onChange={(e) => setModal({ ...modal, fee: e.target.value })} placeholder="300" className={inputCls} />
              </Field>
              <Field label="Status">
                <select value={modal.status} onChange={(e) => setModal({ ...modal, status: e.target.value })} className={inputCls}>
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Problem / Visit Details" span>
                <textarea value={modal.reason} onChange={(e) => setModal({ ...modal, reason: e.target.value })} rows={3} placeholder="e.g. Fever & cough since 2 days, BP check…" className={`${inputCls} resize-none`} />
              </Field>
            </div>
            <FormErr>{err}</FormErr>
            <div className="mt-6 flex justify-end gap-2">
              <GhostBtn onClick={() => setModal(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit"><Icon name="check" className="h-4 w-4" /> {modal.id ? "Save Changes" : "Book Appointment"}</PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

