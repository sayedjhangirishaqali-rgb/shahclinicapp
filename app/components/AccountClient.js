"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icons";
import { toastSuccess, showError, confirmDelete } from "./swal";

const inputCls =
  "w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-[15px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100";

const interestPresets = [
  "Diabetes medicines",
  "Blood pressure medicines",
  "Vitamins & supplements",
  "Baby & mother care",
  "First aid & bandages",
  "BP monitor / glucometer",
  "Seasonal flu medicines",
  "Skin care products",
];

const STORAGE_KEY = "shah-customer-account";

export default function AccountClient() {
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState(null);

  // login state
  const [step, setStep] = useState("email"); // email | otp
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(0);

  // profile
  const [profile, setProfile] = useState({ name: "", phone: "" });
  const [profileBusy, setProfileBusy] = useState(false);

  // purchase form
  const [purchase, setPurchase] = useState({ item: "", qty: "1", price: "", date: "", note: "" });
  const [purchaseBusy, setPurchaseBusy] = useState(false);
  const [purchaseErr, setPurchaseErr] = useState("");

  // interests
  const [interests, setInterests] = useState([]);
  const [customInterest, setCustomInterest] = useState("");
  const [futureNotes, setFutureNotes] = useState("");
  const [interestsBusy, setInterestsBusy] = useState(false);

  const loadAccount = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/customer/me", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setCustomer(data.customer);
        setProfile({ name: data.customer.name || "", phone: data.customer.phone || "" });
        setInterests(data.customer.interests || []);
        setFutureNotes(data.customer.futureNotes || "");
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ email: data.customer.email }));
        } catch {
          /* ignore */
        }
      } else {
        setCustomer(null);
      }
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(loadAccount, 0);
    return () => window.clearTimeout(t);
  }, [loadAccount]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const sendOtp = async (e) => {
    if (e) e.preventDefault();
    setErr("");
    setInfo("");
    const mail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      setErr("Please enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: mail }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setErr(data.error || "Could not send OTP. Please try again.");
        if (data.wait) setCooldown(Number(data.wait) || 30);
        return;
      }
      setStep("otp");
      setCooldown(30);
      setInfo(`We sent a 6-digit code to ${mail}. Check your inbox (and spam folder).`);
      toastSuccess("OTP sent", `Code emailed to ${mail}.`);
    } catch {
      setErr("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setErr("");
    if (!/^\d{6}$/.test(otp.trim())) {
      setErr("Please enter the 6-digit code.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code: otp.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setErr(data.error || "Invalid code. Please try again.");
        return;
      }
      toastSuccess("Login successful", "You are now logged in.");
      setOtp("");
      setStep("email");
      await loadAccount();
    } catch {
      setErr("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/customer/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setCustomer(null);
    setEmail("");
    setInfo("");
    setErr("");
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileBusy(true);
    try {
      const res = await fetch("/api/customer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        showError("Update failed", data.error || "Could not update profile.");
        return;
      }
      toastSuccess("Profile updated", "Your details have been saved.");
      await loadAccount();
    } catch {
      showError("Update failed", "Could not reach the server.");
    } finally {
      setProfileBusy(false);
    }
  };

  const addPurchase = async (e) => {
    e.preventDefault();
    setPurchaseErr("");
    if (!purchase.item.trim()) return setPurchaseErr("Product / medicine name is required.");
    if (!purchase.date) return setPurchaseErr("Purchase date is required.");
    setPurchaseBusy(true);
    try {
      const res = await fetch("/api/customer/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...purchase, qty: Number(purchase.qty || 1), price: Number(purchase.price || 0) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setPurchaseErr(data.error || "Could not save purchase.");
        return;
      }
      toastSuccess("Purchase saved", `"${purchase.item.trim()}" added to your history.`);
      setPurchase({ item: "", qty: "1", price: "", date: "", note: "" });
      await loadAccount();
    } catch {
      setPurchaseErr("Could not reach the server.");
    } finally {
      setPurchaseBusy(false);
    }
  };

  const removePurchase = async (p) => {
    if (!(await confirmDelete(`Delete "${p.item}"?`, "This entry will be removed from your purchase history."))) return;
    try {
      const res = await fetch("/api/customer/purchases", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        showError("Delete failed", data.error || "Could not delete entry.");
        return;
      }
      toastSuccess("Removed", "Purchase history updated.");
      await loadAccount();
    } catch {
      showError("Delete failed", "Could not reach the server.");
    }
  };

  const toggleInterest = (label) => {
    setInterests((prev) => (prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]));
  };

  const addCustomInterest = () => {
    const t = customInterest.trim();
    if (!t) return;
    setInterests((prev) => (prev.includes(t) ? prev : [...prev, t]));
    setCustomInterest("");
  };

  const saveInterests = async () => {
    setInterestsBusy(true);
    try {
      const res = await fetch("/api/customer/interests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interests, futureNotes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        showError("Save failed", data.error || "Could not save interests.");
        return;
      }
      toastSuccess("Interests saved", "We'll use these for your future purchases.");
      await loadAccount();
    } catch {
      showError("Save failed", "Could not reach the server.");
    } finally {
      setInterestsBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-[2rem] bg-white px-6 py-16 text-center shadow-xl ring-1 ring-slate-100">
        <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-teal-200 border-t-teal-600" />
        <p className="mt-3 text-sm font-semibold text-slate-500">Loading your account…</p>
      </div>
    );
  }

  /* ---------------- LOGIN VIEW ---------------- */
  if (!customer) {
    return (
      <div className="mx-auto max-w-md">
        <div className="rounded-[2rem] bg-white p-7 shadow-2xl shadow-teal-900/10 sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600/10 text-teal-700">
              <Icon name="users" className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Customer Login</h1>
              <p className="text-sm text-slate-500">Login with email OTP to see your history &amp; interests.</p>
            </div>
          </div>

          {err && <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{err}</div>}
          {info && !err && <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-800">{info}</div>}

          {step === "email" ? (
            <form onSubmit={sendOtp} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="acct-email" className="mb-1.5 block text-sm font-bold text-slate-700">Email address *</label>
                <input
                  id="acct-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErr("");
                  }}
                  placeholder="you@example.com"
                  className={inputCls}
                  autoComplete="email"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 px-8 py-3.5 font-extrabold text-white shadow-lg shadow-teal-600/25 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                <Icon name="mail" className="h-5 w-5" /> {busy ? "Sending OTP…" : "Send OTP"}
              </button>
              <p className="text-center text-xs text-slate-400">
                New customer? Just enter your email — your account is created automatically after OTP verification.
              </p>
            </form>
          ) : (
            <form onSubmit={verifyOtp} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="acct-otp" className="mb-1.5 block text-sm font-bold text-slate-700">Enter 6-digit OTP *</label>
                <input
                  id="acct-otp"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setErr("");
                  }}
                  placeholder="123456"
                  className={`${inputCls} text-center text-2xl font-extrabold tracking-[0.5em]`}
                  autoComplete="one-time-code"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 px-8 py-3.5 font-extrabold text-white shadow-lg shadow-teal-600/25 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                <Icon name="check" className="h-5 w-5" /> {busy ? "Verifying…" : "Verify & Login"}
              </button>
              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                    setErr("");
                    setInfo("");
                  }}
                  className="font-bold text-slate-500 hover:text-slate-800"
                >
                  ← Change email
                </button>
                <button
                  type="button"
                  disabled={cooldown > 0 || busy}
                  onClick={sendOtp}
                  className="font-bold text-teal-700 hover:text-teal-800 disabled:text-slate-400"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- LOGGED-IN ACCOUNT VIEW ---------------- */
  const purchases = [...(customer.purchases || [])].sort((a, b) => (a.date < b.date ? 1 : -1));
  const totalSpent = purchases.reduce((s, p) => s + Number(p.price || 0) * Number(p.qty || 1), 0);

  return (
    <div className="space-y-8">
      {/* Header card */}
      <div className="flex flex-col justify-between gap-4 rounded-[2rem] bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-600 p-7 text-white shadow-xl sm:flex-row sm:items-center sm:p-9">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-200">My Account</p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Welcome back{customer.name ? `, ${customer.name}` : ""}!</h1>
          <p className="mt-1 text-sm text-teal-100/90">Logged in as {customer.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/contact" className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-teal-800 shadow transition hover:bg-teal-50">
            Contact Clinic
          </Link>
          <button type="button" onClick={logout} className="rounded-full border border-white/50 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/10">
            Logout
          </button>
        </div>
      </div>

      {/* Profile */}
      <div className="rounded-[1.75rem] bg-white p-6 shadow-lg ring-1 ring-slate-100 sm:p-8">
        <h2 className="text-lg font-extrabold text-slate-900">Your details</h2>
        <p className="mt-1 text-sm text-slate-500">Optional — helps the clinic recognise you at the counter.</p>
        <form onSubmit={saveProfile} className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Full name</label>
            <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Fatima Sheikh" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Phone</label>
            <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} placeholder="0300 1234567" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Email</label>
            <input value={customer.email} disabled className={`${inputCls} bg-slate-100 text-slate-400`} />
          </div>
          <div className="sm:col-span-3">
            <button type="submit" disabled={profileBusy} className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60">
              {profileBusy ? "Saving…" : "Save Details"}
            </button>
          </div>
        </form>
      </div>

      {/* Purchase history */}
      <div className="rounded-[1.75rem] bg-white p-6 shadow-lg ring-1 ring-slate-100 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Purchase history</h2>
            <p className="mt-1 text-sm text-slate-500">
              {purchases.length} purchase(s) · total value <strong className="text-slate-700">Rs. {totalSpent.toLocaleString("en-PK")}</strong>
            </p>
          </div>
        </div>

        <form onSubmit={addPurchase} noValidate className="mt-5 grid gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Medicine / product *</label>
            <input value={purchase.item} onChange={(e) => setPurchase((p) => ({ ...p, item: e.target.value }))} placeholder="e.g. Paracetamol 650mg" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Qty</label>
            <input type="number" min="1" value={purchase.qty} onChange={(e) => setPurchase((p) => ({ ...p, qty: e.target.value }))} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Price (Rs.)</label>
            <input type="number" min="0" step="any" value={purchase.price} onChange={(e) => setPurchase((p) => ({ ...p, price: e.target.value }))} placeholder="0" className={inputCls} />
          </div>
          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Date *</label>
            <input type="date" value={purchase.date} onChange={(e) => setPurchase((p) => ({ ...p, date: e.target.value }))} className={inputCls} />
          </div>
          <div className="sm:col-span-12">
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Note (optional)</label>
            <input value={purchase.note} onChange={(e) => setPurchase((p) => ({ ...p, note: e.target.value }))} placeholder="e.g. bought for fever, doctor advised 5 days" className={inputCls} />
          </div>
          {purchaseErr && <p className="text-[13px] font-semibold text-red-600 sm:col-span-12">{purchaseErr}</p>}
          <div className="sm:col-span-12">
            <button type="submit" disabled={purchaseBusy} className="flex items-center gap-2 rounded-full bg-teal-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-teal-700 disabled:opacity-60">
              <Icon name="plus" className="h-4 w-4" /> {purchaseBusy ? "Saving…" : "Add to history"}
            </button>
          </div>
        </form>

        {purchases.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center">
            <p className="font-bold text-slate-700">No purchases saved yet</p>
            <p className="mt-1 text-sm text-slate-500">Add a purchase above — it stays saved with your account.</p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-2xl ring-1 ring-slate-100">
            <table className="w-full min-w-[620px]">
              <thead className="bg-slate-50 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Note</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[14.5px] text-slate-700">
                {purchases.map((p) => (
                  <tr key={p.id} className="hover:bg-teal-50/40">
                    <td className="px-4 py-3 font-semibold whitespace-nowrap">{p.date}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{p.item}</td>
                    <td className="px-4 py-3">{p.qty}</td>
                    <td className="px-4 py-3 font-semibold">Rs. {Number(p.price || 0).toLocaleString("en-PK")}</td>
                    <td className="px-4 py-3 max-w-[220px] truncate text-slate-500">{p.note || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => removePurchase(p)} aria-label={`Delete ${p.item}`} className="rounded-lg p-2 text-red-500 transition hover:bg-red-50">
                        <Icon name="trash" className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Interests */}
      <div className="rounded-[1.75rem] bg-white p-6 shadow-lg ring-1 ring-slate-100 sm:p-8">
        <h2 className="text-lg font-extrabold text-slate-900">Your interests</h2>
        <p className="mt-1 text-sm text-slate-500">Tell us what you might need in future — we&rsquo;ll keep these items in mind for your next visit or order.</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {interestPresets.map((label) => {
            const active = interests.includes(label);
            return (
              <button
                key={label}
                type="button"
                onClick={() => toggleInterest(label)}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition ${
                  active ? "bg-teal-600 text-white shadow-md shadow-teal-600/25" : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                }`}
              >
                {active && <Icon name="check" className="h-4 w-4" />}
                {label}
              </button>
            );
          })}
          {interests
            .filter((x) => !interestPresets.includes(x))
            .map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => toggleInterest(label)}
                className="flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-sm font-bold text-white shadow-md shadow-teal-600/25 transition"
              >
                <Icon name="check" className="h-4 w-4" /> {label}
              </button>
            ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <input
            value={customInterest}
            onChange={(e) => setCustomInterest(e.target.value)}
            placeholder="Add your own interest… e.g. Allergy tablets"
            className={`${inputCls} max-w-md flex-1`}
          />
          <button type="button" onClick={addCustomInterest} className="rounded-full border border-teal-200 bg-teal-50 px-5 py-2.5 text-sm font-bold text-teal-800 transition hover:bg-teal-100">
            Add
          </button>
        </div>

        <div className="mt-5">
          <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Future purchase notes (optional)</label>
          <textarea
            rows={3}
            value={futureNotes}
            onChange={(e) => setFutureNotes(e.target.value)}
            placeholder="e.g. Need BP monitor next month, baby vaccination in March…"
            className={`${inputCls} resize-none`}
          />
        </div>

        <button
          type="button"
          onClick={saveInterests}
          disabled={interestsBusy}
          className="mt-5 flex items-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60"
        >
          <Icon name="check" className="h-4 w-4" /> {interestsBusy ? "Saving…" : "Save Interests"}
        </button>
      </div>

      {/* Link to messages */}
      <div className="rounded-[1.75rem] border border-teal-100 bg-teal-50/70 p-6 text-center sm:p-8">
        <p className="font-extrabold text-teal-900">Need to send a message or appointment request?</p>
        <p className="mt-1 text-sm text-teal-800/80">Your email is already verified — just open the Contact page.</p>
        <Link href="/contact" className="mt-4 inline-flex items-center gap-2 rounded-full bg-teal-600 px-6 py-3 font-bold text-white shadow-md shadow-teal-600/25 transition hover:bg-teal-700">
          Go to Contact page <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
