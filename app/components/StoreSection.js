"use client";

import { useMemo, useState } from "react";
import Icon from "./Icons";
import { products, storeCategories } from "./site";
import { toastSuccess } from "./swal";

const filters = ["All", "Medicines", "Supplements", "Baby Care", "Devices"];

export default function StoreSection() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState({});
  const [added, setAdded] = useState(null);

  const cartCount = Object.values(cart).reduce((s, n) => s + n, 0);

  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (filter === "All" || p.category === filter) &&
          p.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [filter, query]
  );

  const addToCart = (p) => {
    setCart((c) => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }));
    setAdded(p.id);
    toastSuccess("Added to basket", `${p.name} — Rs. ${p.price}`);
    window.setTimeout(() => setAdded(null), 1400);
  };

  return (
    <section id="medical-store" className="scroll-mt-32 bg-gradient-to-b from-teal-900 via-teal-950 to-slate-950 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-teal-200 ring-1 ring-white/15">
              <Icon name="pill" className="h-4 w-4" /> Shah Medical Store
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Genuine medicines, <span className="text-teal-300">honest prices</span> — right next to the clinic.
            </h2>
            <p className="mt-3 leading-relaxed text-teal-100/80">
              Fully-licensed pharmacy run by a registered pharmacist. Every strip is batch-checked, properly stored,
              and billed with MRP — plus free home delivery within 3 km on orders above Rs. 499.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/15">
            <span className="relative">
              <Icon name="bag" className="h-8 w-8 text-teal-200" />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs font-extrabold text-slate-900">
                  {cartCount}
                </span>
              )}
            </span>
            <div className="text-sm">
              <p className="font-bold text-white">Your basket</p>
              <p className="text-teal-200">{cartCount === 0 ? "Nothing added yet" : `${cartCount} item(s) — order on call/WhatsApp`}</p>
            </div>
          </div>
        </div>

        {/* Category cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {storeCategories.map((c) => (
            <div key={c.title} className="rounded-3xl bg-white/[0.07] p-5 ring-1 ring-white/10 backdrop-blur transition hover:bg-white/[0.12]">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-400/20 text-teal-200">
                <Icon name={c.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-teal-100/75">{c.desc}</p>
            </div>
          ))}
        </div>

        {/* Shop */}
        <div className="mt-10 rounded-[2rem] bg-white p-5 text-slate-800 shadow-2xl sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">Shop essentials</h3>
              <p className="text-sm text-slate-500">Search, filter and add items — then confirm your order on call. Prescription medicines need a valid prescription.</p>
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products… e.g. vitamin, diaper, BP"
              className="w-full rounded-full border border-slate-200 bg-slate-50 px-5 py-3 text-sm outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100 lg:max-w-xs"
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                  filter === f ? "bg-teal-600 text-white shadow-md shadow-teal-600/25" : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="py-10 text-center text-sm font-medium text-slate-500">
              Nothing found for “{query}”. Call us — we stock 5,000+ more items at the store.
            </p>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((p) => (
                <article key={p.id} className="group flex flex-col rounded-3xl border border-slate-100 bg-slate-50/70 p-5 transition hover:border-teal-200 hover:bg-white hover:shadow-lg hover:shadow-teal-600/5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-600/10 text-teal-700">
                      <Icon name="pill" className="h-5 w-5" />
                    </span>
                    {p.tag && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-amber-700">
                        {p.tag}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 font-bold leading-snug text-slate-900">{p.name}</h4>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-slate-400">{p.category}</p>
                  <div className="mt-auto flex items-end justify-between pt-4">
                    <p>
                      <span className="text-xl font-extrabold text-teal-700">Rs. {p.price}</span>{" "}
                      <span className="text-sm text-slate-400 line-through">Rs. {p.mrp}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-white transition ${
                        added === p.id ? "bg-emerald-600" : "bg-slate-900 hover:bg-teal-700"
                      }`}
                    >
                      {added === p.id ? (
                        <>
                          <Icon name="check" className="h-4 w-4" /> Added
                        </>
                      ) : (
                        <>
                          <Icon name="bag" className="h-4 w-4" /> Add
                        </>
                      )}
                    </button>
                  </div>
                  {cart[p.id] > 0 && <p className="mt-2 text-xs font-bold text-teal-700">{cart[p.id]} in basket</p>}
                </article>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-dashed border-slate-200 pt-5 text-sm font-medium text-slate-600">
            <span className="flex items-center gap-2"><Icon name="shield" className="h-4 w-4 text-teal-600" /> Batch-verified expiry</span>
            <span className="flex items-center gap-2"><Icon name="truck" className="h-4 w-4 text-teal-600" /> Free delivery above Rs. 499 (3 km)</span>
            <span className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-teal-600" /> Proper bill on every order</span>
          </div>
        </div>
      </div>
    </section>
  );
}
