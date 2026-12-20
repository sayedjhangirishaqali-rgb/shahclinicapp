"use client";
"use no memo";

import { useRef, useState } from "react";
import Icon from "../../components/Icons";
import { confirmDelete, showError, toastSuccess } from "../../components/swal";
import { categoryById, money, useStore } from "../components/store";
import { exportMedicinesExcel, exportMedicinesPdf, parseMedicinesExcel } from "../components/exports";
import { EmptyState, Field, FormErr, GhostBtn, IconAction, Modal, PageHeader, PrimaryBtn, SearchBar, inputCls, tdCls, thCls } from "../components/ui";

const blank = { id: "", name: "", categoryId: "", sku: "", price: "", cost: "", quantity: "", detail: "", expiry: "" };

export default function MedicinesPage() {
  const { data, saveMedicine, addMedicines, deleteMedicine } = useStore();
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [modal, setModal] = useState(null);
  const [err, setErr] = useState("");
  const fileRef = useRef(null);

  const filtered = data.medicines.filter((m) => {
    const cat = categoryById(data, m.categoryId);
    const q = query.toLowerCase();
    const hit =
      m.name.toLowerCase().includes(q) ||
      (m.sku || "").toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q) ||
      (cat && cat.name.toLowerCase().includes(q));
    return hit && (catFilter === "All" || m.categoryId === catFilter);
  });

  const openAdd = () => {
    setErr("");
    setModal({ ...blank, categoryId: data.categories[0]?.id || "" });
  };
  const openEdit = (m) => {
    setErr("");
    setModal({ ...m });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!modal.name.trim()) return setErr("Medicine name is required.");
    if (!modal.categoryId) return setErr("Please select a category.");
    if (modal.sku && data.medicines.some((m) => (m.sku || "").toLowerCase() === modal.sku.trim().toLowerCase() && m.id !== modal.id)) {
      return setErr("This SKU already exists. Use a unique SKU.");
    }
    if (Number(modal.price) < 0 || Number(modal.quantity) < 0) return setErr("Price and quantity cannot be negative.");
    const isEdit = Boolean(modal.id);
    saveMedicine({
      id: modal.id || "",
      name: modal.name.trim(),
      categoryId: modal.categoryId,
      sku: modal.sku.trim(),
      price: Number(modal.price || 0),
      cost: Number(modal.cost || 0),
      quantity: Number(modal.quantity || 0),
      detail: modal.detail.trim(),
      expiry: modal.expiry || "—",
    });
    setModal(null);
    toastSuccess(isEdit ? "Medicine updated" : "Medicine added", `"${modal.name.trim()}" (${modal.sku.trim() || "SKU auto-generated"}) saved to stock.`);
  };

  const remove = async (m) => {
    if (await confirmDelete(`Delete "${m.name}"?`, `${m.id} · ${m.sku} will be removed from the store. This cannot be undone.`)) {
      deleteMedicine(m.id);
      toastSuccess("Medicine deleted", `"${m.name}" removed from inventory.`);
    }
  };

  const exportOpts = { categoryName: (m) => (categoryById(data, m.categoryId) || {}).name || "" };

  const downloadPdf = async () => {
    if (filtered.length === 0) return toastSuccess("Nothing to export", "No products match the current filter.");
    await exportMedicinesPdf(filtered, exportOpts);
    toastSuccess("PDF generated", `${filtered.length} product(s) exported to PDF.`);
  };

  const downloadExcel = async () => {
    if (filtered.length === 0) return toastSuccess("Nothing to export", "No products match the current filter.");
    await exportMedicinesExcel(filtered, exportOpts);
    toastSuccess("Excel generated", `${filtered.length} product(s) exported to Excel.`);
  };

  const pickImportFile = () => fileRef.current?.click();

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    try {
      const rows = await parseMedicinesExcel(file);
      if (rows.length === 0) {
        return showError("Nothing to import", "The Excel sheet has no medicine rows. Use the exported template columns (Medicine, Category, SKU, Price, Cost, Quantity, Expiry, Detail).");
      }

      // Map category name (or ID) to an existing categoryId; fall back to first category.
      const byName = new Map(data.categories.map((c) => [c.name.toLowerCase(), c.id]));
      const byId = new Set(data.categories.map((c) => c.id));
      const fallbackCat = data.categories[0]?.id || "";

      const prepared = rows.map((r) => {
        let categoryId = "";
        if (r.categoryId && byId.has(r.categoryId)) categoryId = r.categoryId;
        else if (r.category && byName.has(r.category.toLowerCase())) categoryId = byName.get(r.category.toLowerCase());
        return {
          name: r.name || r.sku || "Imported Medicine",
          categoryId: categoryId || fallbackCat,
          sku: r.sku,
          price: r.price,
          cost: r.cost,
          quantity: r.quantity,
          expiry: r.expiry,
          detail: r.detail,
        };
      });

      addMedicines(prepared);
      toastSuccess("Excel imported", `${prepared.length} row(s) processed — new medicines added to the list (duplicate SKUs skipped).`);
    } catch (err2) {
      showError("Import failed", err2?.message || "Could not read this Excel file. Please upload a valid .xlsx or .xls file.");
    }
  };

  return (
    <div>
      <PageHeader title="Medicines" subtitle="Store inventory — name, category ID, SKU, sale price, stock quantity and full detail for every medicine.">
        <GhostBtn onClick={downloadPdf}>
          <Icon name="receipt" className="h-4 w-4" /> Generate PDF
        </GhostBtn>
        <GhostBtn onClick={downloadExcel}>
          <Icon name="chart" className="h-4 w-4" /> Generate Excel
        </GhostBtn>
        <GhostBtn onClick={pickImportFile}>
          <Icon name="truck" className="h-4 w-4" /> Import Excel
        </GhostBtn>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleImportFile}
          className="hidden"
          aria-label="Import medicines from Excel"
        />
        <PrimaryBtn onClick={openAdd}>
          <Icon name="plus" className="h-4 w-4" /> Add Medicine
        </PrimaryBtn>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search name, SKU or ID…" />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold outline-none focus:border-teal-500">
          <option value="All">All Categories</option>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.id})
            </option>
          ))}
        </select>
        <span className="text-sm font-semibold text-slate-400">
          {filtered.length} item(s) · stock value {money(filtered.reduce((s, m) => s + Number(m.price) * Number(m.quantity), 0))}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="pill" title="No medicines found" desc="Try a different search or category — or add a new medicine to the store.">
          <PrimaryBtn onClick={openAdd}>
            <Icon name="plus" className="h-4 w-4" /> Add Medicine
          </PrimaryBtn>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[920px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>Medicine (ID)</th>
                <th className={thCls}>Category ID</th>
                <th className={thCls}>SKU</th>
                <th className={thCls}>Price</th>
                <th className={thCls}>Quantity</th>
                <th className={thCls}>Detail</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => {
              if (!m) return null;
                const cat = categoryById(data, m.categoryId);
                const qty = Number(m.quantity);
                return (
                  <tr key={m.id} className="transition hover:bg-teal-50/50">
                    <td className={tdCls}>
                      <span className="font-bold text-slate-900">{m.name}</span>
                      <span className="block text-xs font-medium text-slate-400">{m.id}{m.expiry && m.expiry !== "—" ? ` · Exp ${m.expiry}` : ""}</span>
                    </td>
                    <td className={tdCls}>
                      <span className="rounded-lg bg-teal-600/10 px-2.5 py-1 font-mono text-[12.5px] font-bold text-teal-800">{m.categoryId}</span>
                      <span className="block text-xs text-slate-400">{cat ? cat.name : "Unknown"}</span>
                    </td>
                    <td className={`${tdCls} font-mono text-[13.5px] font-semibold`}>{m.sku}</td>
                    <td className={`${tdCls} font-extrabold text-slate-900`}>
                      {money(m.price)}
                      {Number(m.cost) > 0 && <span className="block text-xs font-medium text-slate-400">Cost {money(m.cost)}</span>}
                    </td>
                    <td className={tdCls}>
                      <span className={`inline-flex min-w-11 items-center justify-center rounded-full px-2.5 py-1 text-sm font-extrabold ${qty === 0 ? "bg-red-100 text-red-700" : qty <= 10 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {qty}
                      </span>
                      {qty === 0 && <span className="ml-1.5 text-xs font-bold text-red-500">Out of stock</span>}
                      {qty > 0 && qty <= 10 && <span className="ml-1.5 text-xs font-bold text-amber-600">Low</span>}
                    </td>
                    <td className={`${tdCls} max-w-[260px] truncate text-slate-500`}>{m.detail || "—"}</td>
                    <td className={tdCls}>
                      <div className="flex justify-end gap-1">
                        <IconAction icon="edit" label={`Edit ${m.name}`} onClick={() => openEdit(m)} />
                        <IconAction icon="trash" label={`Delete ${m.name}`} danger onClick={() => remove(m)} />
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
        <Modal title={modal.id ? `Edit Medicine — ${modal.id}` : "Add New Medicine"} subtitle="Fill name, category, SKU, price, quantity and detail." onClose={() => setModal(null)} wide>
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Medicine Name *">
                <input value={modal?.name || ""} onChange={(e) => setModal((m) => ({ ...(m || {}), name: e.target.value }))} placeholder="e.g. Paracetamol 500mg (10 tabs)" className={inputCls} autoFocus />
              </Field>
              <Field label="Category *">
                <select value={modal.categoryId} onChange={(e) => setModal({ ...modal, categoryId: e.target.value })} className={inputCls}>
                  <option value="">Select category…</option>
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.id})
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="SKU (blank = auto)">
                <input value={modal.sku} onChange={(e) => setModal({ ...modal, sku: e.target.value })} placeholder="e.g. SH-MED-101" className={`${inputCls} font-mono`} />
              </Field>
              <Field label="Expiry (YYYY-MM)">
                <input value={modal.expiry} onChange={(e) => setModal({ ...modal, expiry: e.target.value })} placeholder="2027-08" className={inputCls} />
              </Field>
              <Field label="Sale Price (Rs.) *">
                <input type="number" min="0" step="any" value={modal.price} onChange={(e) => setModal({ ...modal, price: e.target.value })} placeholder="0" className={inputCls} />
              </Field>
              <Field label="Purchase Cost (Rs.)">
                <input type="number" min="0" step="any" value={modal.cost} onChange={(e) => setModal({ ...modal, cost: e.target.value })} placeholder="0" className={inputCls} />
              </Field>
              <Field label="Quantity in Stock *">
                <input type="number" min="0" step="1" value={modal.quantity} onChange={(e) => setModal({ ...modal, quantity: e.target.value })} placeholder="0" className={inputCls} />
              </Field>
              <Field label="Medicine ID">
                <input value={modal.id || "Auto-generated (MED-xxx)"} disabled className={`${inputCls} bg-slate-50 font-mono text-slate-400`} />
              </Field>
              <Field label="Detail / Dosage" span>
                <textarea value={modal.detail} onChange={(e) => setModal({ ...modal, detail: e.target.value })} rows={3} placeholder="Uses, dosage, Rx required or not, storage…" className={`${inputCls} resize-none`} />
              </Field>
            </div>
            <FormErr>{err}</FormErr>
            <div className="mt-6 flex justify-end gap-2">
              <GhostBtn onClick={() => setModal(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit">
                <Icon name="check" className="h-4 w-4" /> {modal.id ? "Save Changes" : "Add Medicine"}
              </PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

