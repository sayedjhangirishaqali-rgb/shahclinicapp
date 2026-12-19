"use client";

import Icon from "../../components/Icons";
import { money } from "./store";
import { inputCls } from "./ui";

export const emptyItem = () => ({ medicineId: "", qty: 1, price: 0 });

export default function InvoiceItemsForm({ items, setItems, medicines, mode }) {
  const isSale = mode === "sale";

  const update = (idx, patch) => setItems(items.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  const pickMedicine = (idx, medicineId) => {
    const med = medicines.find((m) => m.id === medicineId);
    update(idx, { medicineId, price: med ? Number(isSale ? med.price : med.cost || med.price) : 0 });
  };

  const removeRow = (idx) => setItems(items.filter((_, i) => i !== idx));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[13px] font-bold text-slate-600">{isSale ? "Medicines to sell" : "Medicines to purchase"}</p>
        <button
          type="button"
          onClick={() => setItems([...items, emptyItem()])}
          className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3.5 py-1.5 text-xs font-extrabold text-teal-700 transition hover:bg-teal-100"
        >
          <Icon name="plus" className="h-3.5 w-3.5" /> Add item
        </button>
      </div>
      <div className="space-y-2.5">
        {items.map((it, idx) => {
          const med = medicines.find((m) => m.id === it.medicineId);
          return (
            <div key={idx} className="grid grid-cols-[1fr_auto] gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-[2fr_74px_104px_96px_auto] sm:items-center">
              <div>
                <select value={it.medicineId} onChange={(e) => pickMedicine(idx, e.target.value)} className={inputCls} aria-label="Select medicine">
                  <option value="">Select medicine…</option>
                  {medicines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.sku}) — stock {m.quantity}
                    </option>
                  ))}
                </select>
                {med && (
                  <p className="mt-1 text-[11.5px] font-semibold text-slate-400">
                    {med.id} · {med.sku} · {isSale ? `Stock: ${med.quantity} · MRP-based price ${money(med.price)}` : `Current stock: ${med.quantity} · last cost ${money(med.cost || med.price)}`}
                  </p>
                )}
              </div>
              <input
                type="number" min="0" step="1" value={it.qty}
                onChange={(e) => update(idx, { qty: e.target.value })}
                placeholder="Qty" aria-label="Quantity"
                className={`${inputCls} text-center`}
              />
              <input
                type="number" min="0" step="any" value={it.price}
                onChange={(e) => update(idx, { price: e.target.value })}
                placeholder={isSale ? "Price Rs." : "Cost Rs."} aria-label={isSale ? "Sale price" : "Purchase rate"}
                className={`${inputCls} text-center`}
              />
              <p className="hidden text-right font-extrabold text-slate-900 sm:block">{money(Number(it.qty || 0) * Number(it.price || 0))}</p>
              <button
                type="button"
                onClick={() => removeRow(idx)}
                aria-label="Remove item"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-red-500 transition hover:bg-red-50"
              >
                <Icon name="trash" className="h-4.5 w-4.5" />
              </button>
              <p className="col-span-2 text-right font-extrabold text-slate-900 sm:hidden">{money(Number(it.qty || 0) * Number(it.price || 0))}</p>
            </div>
          );
        })}
        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-400">
            No items yet — click “Add item” and pick a medicine.
          </p>
        )}
      </div>
    </div>
  );
}

export function invoiceSummary(items, discount) {
  const subtotal = items.reduce((s, i) => s + Number(i.qty || 0) * Number(i.price || 0), 0);
  const disc = Math.min(Math.max(Number(discount || 0), 0), subtotal);
  return { subtotal, discount: disc, total: subtotal - disc };
}
