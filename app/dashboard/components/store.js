"use client";

import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "shah-dashboard-v1";
export const DEMO_TODAY = "2026-12-09";

const clone = (o) => JSON.parse(JSON.stringify(o));
const pad = (n, w = 3) => String(n).padStart(w, "0");

export const money = (n = 0) =>
  "Rs." + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 });

export function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" });
}

export const calcStatus = (total, paid) => {
  if (paid >= total) return "Paid";
  if (paid <= 0) return "Unpaid";
  return "Partial";
};

const seedData = {
  counters: { category: 6, medicine: 14, customer: 5, supplier: 3, patient: 6, sale: 1004, purchase: 1003, charge: 1004 },
  categories: [
    { id: "CAT-001", name: "Pain Relief", detail: "Fever, headache and body-pain medicines." },
    { id: "CAT-002", name: "Antibiotics", detail: "Prescription antibiotics — sold only against a valid prescription." },
    { id: "CAT-003", name: "Supplements & Vitamins", detail: "Vitamins, minerals and daily nutrition for all ages." },
    { id: "CAT-004", name: "Baby & Mother Care", detail: "Diapers, baby food and mother-care essentials." },
    { id: "CAT-005", name: "Diabetes & Devices", detail: "Diabetes medicines, glucometers, BP monitors and strips." },
    { id: "CAT-006", name: "First Aid & Surgical", detail: "Bandages, antiseptics, gloves and first-aid kits." },
  ],
  medicines: [
    { id: "MED-001", name: "Paracetamol 650mg (15 tabs)", categoryId: "CAT-001", sku: "SH-MED-001", price: 42, cost: 28, quantity: 180, detail: "Fever & pain relief. 1 tablet 2–3 times daily after food. Strip of 15.", expiry: "2027-08" },
    { id: "MED-002", name: "Ibuprofen 400mg (10 tabs)", categoryId: "CAT-001", sku: "SH-MED-002", price: 85, cost: 60, quantity: 64, detail: "Pain & inflammation relief. Take after food. Avoid on empty stomach.", expiry: "2027-03" },
    { id: "MED-003", name: "Amoxicillin 250mg (10 caps)", categoryId: "CAT-002", sku: "SH-MED-003", price: 120, cost: 88, quantity: 45, detail: "Antibiotic — prescription required. Complete the full course as advised.", expiry: "2026-12" },
    { id: "MED-004", name: "Azithromycin 500mg (3 tabs)", categoryId: "CAT-002", sku: "SH-MED-004", price: 145, cost: 105, quantity: 38, detail: "Antibiotic — prescription required. Once daily as directed by doctor.", expiry: "2027-01" },
    { id: "MED-005", name: "Vitamin D3 60K IU (4 sachets)", categoryId: "CAT-003", sku: "SH-MED-005", price: 180, cost: 130, quantity: 92, detail: "Weekly vitamin D supplement. Dissolve in water after a meal.", expiry: "2027-10" },
    { id: "MED-006", name: "Multivitamin Daily (30 tabs)", categoryId: "CAT-003", sku: "SH-MED-006", price: 299, cost: 210, quantity: 57, detail: "Once-daily multivitamin for adults — energy, immunity and recovery.", expiry: "2027-06" },
    { id: "MED-007", name: "Omega-3 Fish Oil (60 caps)", categoryId: "CAT-003", sku: "SH-MED-007", price: 549, cost: 390, quantity: 23, detail: "Heart & joint support. 1 capsule twice daily with meals.", expiry: "2027-04" },
    { id: "MED-008", name: "Baby Diapers — Medium (42 pc)", categoryId: "CAT-004", sku: "SH-MED-008", price: 499, cost: 360, quantity: 41, detail: "6–11 kg babies. Rash-free dry comfort, dermatologically tested.", expiry: "2028-01" },
    { id: "MED-009", name: "Infant Formula Stage-1 (400g)", categoryId: "CAT-004", sku: "SH-MED-009", price: 565, cost: 480, quantity: 19, detail: "For 0–6 months when advised by a doctor. Prepare exactly as labelled.", expiry: "2027-02" },
    { id: "MED-010", name: "Glucometer Kit with 50 strips", categoryId: "CAT-005", sku: "SH-MED-010", price: 999, cost: 720, quantity: 14, detail: "Accurate sugar testing at home. Includes lancets and carry case.", expiry: "2027-11" },
    { id: "MED-011", name: "BP Monitor — Arm Type", categoryId: "CAT-005", sku: "SH-MED-011", price: 1499, cost: 1100, quantity: 9, detail: "Automatic digital BP monitor with large display. 1-year warranty.", expiry: "—" },
    { id: "MED-012", name: "Metformin 500mg (20 tabs)", categoryId: "CAT-005", sku: "SH-MED-012", price: 68, cost: 45, quantity: 120, detail: "Diabetes medicine — prescription & regular refill support available.", expiry: "2027-09" },
    { id: "MED-013", name: "Antiseptic First-Aid Kit", categoryId: "CAT-006", sku: "SH-MED-013", price: 349, cost: 230, quantity: 31, detail: "Bandages, antiseptic liquid, gauze, tape and cotton — home essential.", expiry: "2027-05" },
    { id: "MED-014", name: "ORS Electrolyte (6 sachets)", categoryId: "CAT-001", sku: "SH-MED-014", price: 95, cost: 62, quantity: 7, detail: "Oral rehydration salts for diarrhoea & dehydration. WHO formula.", expiry: "2026-11" },
  ],
  customers: [
    { id: "CUS-001", name: "Ahmed Raza", email: "ahmed.raza@gmail.com", phone: "0300 1111111", address: "House 14, Masjid Street" },
    { id: "CUS-002", name: "Fatima Sheikh", email: "fatima.sheikh@gmail.com", phone: "0300 2222222", address: "Flat 3B, Green View Apartments" },
    { id: "CUS-003", name: "Rajesh Kumar", email: "rajesh.kumar@yahoo.com", phone: "0300 3333333", address: "22, Station Road" },
    { id: "CUS-004", name: "Maryam Noor", email: "maryam.noor@gmail.com", phone: "0300 4444444", address: "8, College Road" },
    { id: "CUS-005", name: "Walk-in Customer", email: "—", phone: "0300 5555555", address: "Main Market Road" },
  ],
  suppliers: [
    { id: "SUP-001", name: "MediSupply Distributors", email: "contact@medisupply.pk", phone: "0321 5678901", company: "MediSupply (Pvt) Ltd", address: "Industrial Area, Phase II" },
    { id: "SUP-002", name: "PharmaCare Wholesale", email: "orders@pharmacare.pk", phone: "0321 5678902", company: "PharmaCare Traders", address: "Wholesale Market, Godown 7" },
    { id: "SUP-003", name: "HealthFirst Trading Co.", email: "sales@healthfirst.pk", phone: "0321 5678903", company: "HealthFirst Trading", address: "Medical Complex, Shop 12" },
  ],
  patients: [
    { id: "PAT-001", name: "Fatima Sheikh", phone: "0300 2222222", age: "34", gender: "Female", doctor: "Dr. A. Rahman Shah", date: "2026-12-09", time: "10:00 AM", reason: "Fever & cough since 2 days", fee: 300, status: "Arrived" },
    { id: "PAT-002", name: "Ali Hassan", phone: "0300 1000001", age: "8", gender: "Male", doctor: "Dr. Sara Khan", date: "2026-12-09", time: "11:30 AM", reason: "Vaccination due — DPT booster", fee: 200, status: "Booked" },
    { id: "PAT-003", name: "Ahmed Raza", phone: "0300 1111111", age: "52", gender: "Male", doctor: "Dr. Imran Sheikh", date: "2026-12-09", time: "4:00 PM", reason: "Diabetes review, HbA1c report discussion", fee: 500, status: "Booked" },
    { id: "PAT-006", name: "Hira Tariq", phone: "0300 1000006", age: "29", gender: "Female", doctor: "Dr. A. Rahman Shah", date: "2026-12-09", time: "6:30 PM", reason: "BP check & headache", fee: 300, status: "Booked" },
    { id: "PAT-004", name: "Zainab Bano", phone: "0300 1000004", age: "27", gender: "Female", doctor: "Dr. Sara Khan", date: "2026-12-10", time: "9:30 AM", reason: "General health checkup", fee: 300, status: "Booked" },
    { id: "PAT-005", name: "Salman Khan", phone: "0300 1000005", age: "45", gender: "Male", doctor: "Dr. Imran Sheikh", date: "2026-12-08", time: "5:00 PM", reason: "Back pain, follow-up visit", fee: 400, status: "Done" },
  ],
  sales: [
    {
      id: "SA-1001", customerId: "CUS-001", customerName: "Ahmed Raza", date: "2026-12-08",
      items: [
        { medicineId: "MED-001", name: "Paracetamol 650mg (15 tabs)", qty: 2, price: 42 },
        { medicineId: "MED-005", name: "Vitamin D3 60K IU (4 sachets)", qty: 1, price: 180 },
      ],
      subtotal: 264, discount: 0, total: 264, paid: 264, due: 0, status: "Paid", method: "Cash", note: "",
      payments: [{ amount: 264, date: "2026-12-08", method: "Cash" }],
    },
    {
      id: "SA-1002", customerId: "CUS-002", customerName: "Fatima Sheikh", date: "2026-12-09",
      items: [
        { medicineId: "MED-008", name: "Baby Diapers — Medium (42 pc)", qty: 1, price: 499 },
        { medicineId: "MED-006", name: "Multivitamin Daily (30 tabs)", qty: 1, price: 299 },
      ],
      subtotal: 798, discount: 0, total: 798, paid: 300, due: 498, status: "Partial", method: "JazzCash", note: "Balance in 2 days",
      payments: [{ amount: 300, date: "2026-12-09", method: "JazzCash" }],
    },
    {
      id: "SA-1003", customerId: "CUS-003", customerName: "Rajesh Kumar", date: "2026-12-07",
      items: [{ medicineId: "MED-010", name: "Glucometer Kit with 50 strips", qty: 1, price: 999 }],
      subtotal: 999, discount: 0, total: 999, paid: 0, due: 999, status: "Unpaid", method: "Credit", note: "Monthly account customer",
      payments: [],
    },
    {
      id: "SA-1004", customerId: "CUS-005", customerName: "Walk-in Customer", date: "2026-12-09",
      items: [{ medicineId: "MED-001", name: "Paracetamol 650mg (15 tabs)", qty: 1, price: 42 }],
      subtotal: 42, discount: 0, total: 42, paid: 42, due: 0, status: "Paid", method: "Cash", note: "",
      payments: [{ amount: 42, date: "2026-12-09", method: "Cash" }],
    },
  ],
  purchases: [
    {
      id: "PU-1001", supplierId: "SUP-001", supplierName: "MediSupply Distributors", date: "2026-12-06",
      items: [
        { medicineId: "MED-001", name: "Paracetamol 650mg (15 tabs)", qty: 100, price: 28 },
        { medicineId: "MED-003", name: "Amoxicillin 250mg (10 caps)", qty: 50, price: 88 },
      ],
      subtotal: 7200, discount: 0, total: 7200, paid: 7200, due: 0, status: "Paid", method: "Bank Transfer", note: "Bill MS-8821",
      payments: [{ amount: 7200, date: "2026-12-06", method: "Bank Transfer" }],
    },
    {
      id: "PU-1002", supplierId: "SUP-002", supplierName: "PharmaCare Wholesale", date: "2026-12-08",
      items: [
        { medicineId: "MED-005", name: "Vitamin D3 60K IU (4 sachets)", qty: 40, price: 130 },
        { medicineId: "MED-007", name: "Omega-3 Fish Oil (60 caps)", qty: 20, price: 390 },
      ],
      subtotal: 13000, discount: 0, total: 13000, paid: 5000, due: 8000, status: "Partial", method: "Bank Transfer", note: "Balance next week",
      payments: [{ amount: 5000, date: "2026-12-08", method: "Bank Transfer" }],
    },
    {
      id: "PU-1003", supplierId: "SUP-003", supplierName: "HealthFirst Trading Co.", date: "2026-12-09",
      items: [{ medicineId: "MED-011", name: "BP Monitor — Arm Type", qty: 10, price: 1100 }],
      subtotal: 11000, discount: 0, total: 11000, paid: 0, due: 11000, status: "Unpaid", method: "Credit", note: "Payment due in 7 days",
      payments: [],
    },
  ],
  patientCharges: [
    {
      id: "PC-1001", patientId: "PAT-001", patientName: "Fatima Sheikh", date: "2026-12-09",
      service: "Consultation — General Physician", doctor: "Dr. A. Rahman Shah",
      amount: 300, paid: 300, due: 0, status: "Paid", method: "Cash", note: "",
      payments: [{ amount: 300, date: "2026-12-09", method: "Cash" }],
    },
    {
      id: "PC-1002", patientId: "PAT-003", patientName: "Ahmed Raza", date: "2026-12-09",
      service: "Consultation + HbA1c Lab Test", doctor: "Dr. Imran Sheikh",
      amount: 900, paid: 0, due: 900, status: "Unpaid", method: "Credit", note: "Will pay on next visit",
      payments: [],
    },
    {
      id: "PC-1003", patientId: "PAT-002", patientName: "Ali Hassan", date: "2026-12-09",
      service: "Vaccination — DPT Booster", doctor: "Dr. Sara Khan",
      amount: 200, paid: 200, due: 0, status: "Paid", method: "JazzCash", note: "",
      payments: [{ amount: 200, date: "2026-12-09", method: "JazzCash" }],
    },
    {
      id: "PC-1004", patientId: "PAT-005", patientName: "Salman Khan", date: "2026-12-08",
      service: "Consultation — Follow-up", doctor: "Dr. Imran Sheikh",
      amount: 400, paid: 100, due: 300, status: "Partial", method: "Cash", note: "",
      payments: [{ amount: 100, date: "2026-12-08", method: "Cash" }],
    },
  ],
};

const StoreContext = createContext(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

/* ---------- derived helpers (pure, take data) ---------- */
export const categoryById = (data, id) => data.categories.find((c) => c.id === id);
export const medicineById = (data, id) => data.medicines.find((m) => m.id === id);
export const customerBalance = (data, customerId) =>
  data.sales.filter((s) => s.customerId === customerId).reduce((sum, s) => sum + (s.due || 0), 0);
export const supplierBalance = (data, supplierId) =>
  data.purchases.filter((p) => p.supplierId === supplierId).reduce((sum, p) => sum + (p.due || 0), 0);
export const patientDue = (data, patientId) =>
  data.patientCharges.filter((c) => c.patientId === patientId).reduce((sum, c) => sum + (c.due || 0), 0);
export const totalSalesDue = (data) => data.sales.reduce((s, x) => s + (x.due || 0), 0);
export const totalPurchasesDue = (data) => data.purchases.reduce((s, x) => s + (x.due || 0), 0);
export const totalChargesDue = (data) => data.patientCharges.reduce((s, x) => s + (x.due || 0), 0);
export const lowStockMedicines = (data, limit = 10) => data.medicines.filter((m) => Number(m.quantity) <= limit);

const invoiceTotals = (items, discount) => {
  const subtotal = items.reduce((s, i) => s + Number(i.qty) * Number(i.price), 0);
  const disc = Math.min(Number(discount || 0), subtotal);
  return { subtotal, discount: disc, total: subtotal - disc };
};

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => clone(seedData));
  const [hydrated, setHydrated] = useState(false);

  // Load saved data after mount (async callback keeps first render identical to server)
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.categories)) setData(parsed);
        }
      } catch {
        /* corrupted storage — keep seed */
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage full/unavailable — demo still works in-memory */
    }
  }, [data, hydrated]);

  const resetDemo = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setData(clone(seedData));
  };

  /* ----- generic entity save/delete ----- */
  const saveCategory = (form) =>
    setData((prev) => {
      if (form.id) {
        return { ...prev, categories: prev.categories.map((c) => (c.id === form.id ? { ...c, ...form } : c)) };
      }
      const n = prev.counters.category + 1;
      const rec = { ...form, id: `CAT-${pad(n)}` };
      return { ...prev, counters: { ...prev.counters, category: n }, categories: [...prev.categories, rec] };
    });

  const deleteCategory = (id) =>
    setData((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) }));

  const saveMedicine = (form) =>
    setData((prev) => {
      if (form.id) {
        return { ...prev, medicines: prev.medicines.map((m) => (m.id === form.id ? { ...m, ...form } : m)) };
      }
      const n = prev.counters.medicine + 1;
      const rec = { ...form, id: `MED-${pad(n)}`, sku: form.sku || `SH-MED-${pad(n, 3)}` };
      return { ...prev, counters: { ...prev.counters, medicine: n }, medicines: [...prev.medicines, rec] };
    });

  const deleteMedicine = (id) =>
    setData((prev) => ({ ...prev, medicines: prev.medicines.filter((m) => m.id !== id) }));

  /** Bulk add medicines at once — skips rows that duplicate an existing SKU. */
  const addMedicines = (rows = []) =>
    setData((prev) => {
      let nextN = prev.counters.medicine;
      const existingSkus = new Set(prev.medicines.map((m) => (m.sku || "").toLowerCase()));
      const added = [];
      for (const form of rows) {
        const sku = (form.sku || "").trim();
        if (sku && existingSkus.has(sku.toLowerCase())) continue;
        nextN += 1;
        const rec = {
          ...form,
          id: `MED-${pad(nextN)}`,
          sku: sku || `SH-MED-${pad(nextN, 3)}`,
        };
        existingSkus.add(rec.sku.toLowerCase());
        added.push(rec);
      }
      if (added.length === 0) return prev;
      return {
        ...prev,
        counters: { ...prev.counters, medicine: nextN },
        medicines: [...prev.medicines, ...added],
      };
    });

  const saveCustomer = (form) =>
    setData((prev) => {
      if (form.id) return { ...prev, customers: prev.customers.map((c) => (c.id === form.id ? { ...c, ...form } : c)) };
      const n = prev.counters.customer + 1;
      return { ...prev, counters: { ...prev.counters, customer: n }, customers: [...prev.customers, { ...form, id: `CUS-${pad(n)}` }] };
    });

  const deleteCustomer = (id) =>
    setData((prev) => ({ ...prev, customers: prev.customers.filter((c) => c.id !== id) }));

  const saveSupplier = (form) =>
    setData((prev) => {
      if (form.id) return { ...prev, suppliers: prev.suppliers.map((s) => (s.id === form.id ? { ...s, ...form } : s)) };
      const n = prev.counters.supplier + 1;
      return { ...prev, counters: { ...prev.counters, supplier: n }, suppliers: [...prev.suppliers, { ...form, id: `SUP-${pad(n)}` }] };
    });

  const deleteSupplier = (id) =>
    setData((prev) => ({ ...prev, suppliers: prev.suppliers.filter((s) => s.id !== id) }));

  const savePatient = (form) =>
    setData((prev) => {
      if (form.id) return { ...prev, patients: prev.patients.map((p) => (p.id === form.id ? { ...p, ...form } : p)) };
      const n = prev.counters.patient + 1;
      return { ...prev, counters: { ...prev.counters, patient: n }, patients: [...prev.patients, { ...form, id: `PAT-${pad(n)}` }] };
    });

  const deletePatient = (id) =>
    setData((prev) => ({ ...prev, patients: prev.patients.filter((p) => p.id !== id) }));

  /* ----- invoices ----- */
  const createSale = ({ customerId, date, items, discount, paidNow, method, note }) =>
    setData((prev) => {
      const customer = prev.customers.find((c) => c.id === customerId);
      const { subtotal, discount: disc, total } = invoiceTotals(items, discount);
      const paid = Math.min(Math.max(Number(paidNow || 0), 0), total);
      const n = prev.counters.sale + 1;
      const invoice = {
        id: `SA-${n}`,
        customerId,
        customerName: customer ? customer.name : "—",
        date,
        items: clone(items),
        subtotal,
        discount: disc,
        total,
        paid,
        due: total - paid,
        status: calcStatus(total, paid),
        method: paid > 0 ? method : "Credit",
        note: note || "",
        payments: paid > 0 ? [{ amount: paid, date, method }] : [],
      };
      const medicines = prev.medicines.map((m) => {
        const used = items.filter((i) => i.medicineId === m.id).reduce((s, i) => s + Number(i.qty), 0);
        return used ? { ...m, quantity: Math.max(0, Number(m.quantity) - used) } : m;
      });
      return { ...prev, counters: { ...prev.counters, sale: n }, medicines, sales: [invoice, ...prev.sales] };
    });

  const createPurchase = ({ supplierId, date, items, discount, paidNow, method, note }) =>
    setData((prev) => {
      const supplier = prev.suppliers.find((s) => s.id === supplierId);
      const { subtotal, discount: disc, total } = invoiceTotals(items, discount);
      const paid = Math.min(Math.max(Number(paidNow || 0), 0), total);
      const n = prev.counters.purchase + 1;
      const invoice = {
        id: `PU-${n}`,
        supplierId,
        supplierName: supplier ? supplier.name : "—",
        date,
        items: clone(items),
        subtotal,
        discount: disc,
        total,
        paid,
        due: total - paid,
        status: calcStatus(total, paid),
        method: paid > 0 ? method : "Credit",
        note: note || "",
        payments: paid > 0 ? [{ amount: paid, date, method }] : [],
      };
      const medicines = prev.medicines.map((m) => {
        const added = items.filter((i) => i.medicineId === m.id).reduce((s, i) => s + Number(i.qty), 0);
        return added ? { ...m, quantity: Number(m.quantity) + added, cost: items.find((i) => i.medicineId === m.id)?.price ?? m.cost } : m;
      });
      return { ...prev, counters: { ...prev.counters, purchase: n }, medicines, purchases: [invoice, ...prev.purchases] };
    });

  const createPatientCharge = ({ patientId, date, service, doctor, amount, paidNow, method, note }) =>
    setData((prev) => {
      const patient = prev.patients.find((p) => p.id === patientId);
      const total = Math.max(Number(amount || 0), 0);
      const paid = Math.min(Math.max(Number(paidNow || 0), 0), total);
      const n = prev.counters.charge + 1;
      const charge = {
        id: `PC-${n}`,
        patientId,
        patientName: patient ? patient.name : "—",
        date,
        service,
        doctor,
        amount: total,
        total,
        paid,
        due: total - paid,
        status: calcStatus(total, paid),
        method: paid > 0 ? method : "Credit",
        note: note || "",
        payments: paid > 0 ? [{ amount: paid, date, method }] : [],
      };
      return { ...prev, counters: { ...prev.counters, charge: n }, patientCharges: [charge, ...prev.patientCharges] };
    });

  const recordPayment = (collection, id, amount, method, date) =>
    setData((prev) => ({
      ...prev,
      [collection]: prev[collection].map((inv) => {
        if (inv.id !== id) return inv;
        const total = inv.total ?? inv.amount ?? 0;
        const pay = Math.min(Math.max(Number(amount || 0), 0), inv.due || 0);
        if (!pay) return inv;
        const paid = (inv.paid || 0) + pay;
        return {
          ...inv,
          paid,
          due: total - paid,
          status: calcStatus(total, paid),
          method,
          payments: [...(inv.payments || []), { amount: pay, date, method }],
          updatedAt: date,
        };
      }),
    }));

  const deleteInvoice = (collection, id) =>
    setData((prev) => {
      const inv = prev[collection].find((x) => x.id === id);
      if (!inv) return prev;
      let medicines = prev.medicines;
      if ((collection === "sales" || collection === "purchases") && Array.isArray(inv.items)) {
        const sign = collection === "sales" ? 1 : -1; // undo sale = restock, undo purchase = remove stock
        medicines = prev.medicines.map((m) => {
          const qty = inv.items.filter((i) => i.medicineId === m.id).reduce((s, i) => s + Number(i.qty), 0);
          return qty ? { ...m, quantity: Math.max(0, Number(m.quantity) + sign * qty) } : m;
        });
      }
      return { ...prev, medicines, [collection]: prev[collection].filter((x) => x.id !== id) };
    });

  return (
    <StoreContext.Provider
      value={{
        data,
        hydrated,
        resetDemo,
        saveCategory,
        deleteCategory,
        saveMedicine,
        addMedicines,
        deleteMedicine,
        saveCustomer,
        deleteCustomer,
        saveSupplier,
        deleteSupplier,
        savePatient,
        deletePatient,
        createSale,
        createPurchase,
        createPatientCharge,
        recordPayment,
        deleteInvoice,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
