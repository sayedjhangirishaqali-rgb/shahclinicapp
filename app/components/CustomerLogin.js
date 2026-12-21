"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icons";
import { toastSuccess } from "./swal";

const inputCls =
  "w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-[15px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100";

const STORAGE_KEY = "shah-customer-verified";

/**
 * Customer email + OTP login.
 * Step 1: enter email → 6-digit OTP is emailed.
 * Step 2: enter OTP → verified. The verified email is stored in localStorage
 * and passed up via onVerified so the contact form can send messages.
 */
export default function CustomerLogin({ onVerified, onLogout }) {
  const [step, setStep] = useState("email"); // "email" | "otp" | "done"
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(0);

  // Restore an already-verified session: first from localStorage, then from the
  // signed customer cookie (set by /api/otp/verify or the /account page login).
  useEffect(() => {
    let cancelled = false;
    const t = window.setTimeout(async () => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved?.email && saved?.verified) {
            if (cancelled) return;
            setEmail(saved.email);
            setStep("done");
            onVerified?.(saved);
            return;
          }
        }
      } catch {
        /* ignore corrupt storage */
      }
      // No local session — ask the server if the customer cookie is still valid.
      try {
        const res = await fetch("/api/customer/me", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && data.ok && data.customer?.email) {
          const session = { email: data.customer.email, verified: true, name: data.customer.name || "" };
          setEmail(session.email);
          setStep("done");
          onVerified?.(session);
        }
      } catch {
        /* not logged in — stay on the login form */
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [onVerified]);

  // Countdown for "resend OTP"
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const sendOtp = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setInfo("");
    const mail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: mail }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not send OTP. Please try again.");
        if (data.wait) setCooldown(Number(data.wait) || 30);
        return;
      }
      setStep("otp");
      setCooldown(30);
      setInfo(`We sent a 6-digit code to ${mail}. Check your inbox (and spam folder).`);
      toastSuccess("OTP sent", `Code emailed to ${mail}.`);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Please enter the 6-digit code.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid code. Please try again.");
        return;
      }
      const session = { email: email.trim().toLowerCase(), verified: true, name: data.customer?.name || "" };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } catch {
        /* storage unavailable — session works in-memory */
      }
      setStep("done");
      toastSuccess("Email verified", "You can now send a message to the clinic.");
      onVerified?.(session);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    try {
      await fetch("/api/customer/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    setStep("email");
    setEmail("");
    setCode("");
    setError("");
    setInfo("");
    onLogout?.();
  };

  if (step === "done") {
    return (
      <div className="rounded-[2rem] bg-white p-6 shadow-2xl shadow-teal-900/10 sm:p-9">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Icon name="check" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">You&rsquo;re verified</h2>
            <p className="text-sm text-slate-500">
              Signed in as <strong className="text-slate-700">{email}</strong>
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          You can now send your message below. We&rsquo;ll email you a reply from the clinic.
        </p>
        <Link href="/account" className="mt-4 inline-flex items-center gap-2 font-bold text-teal-700 hover:text-teal-800">
          View my account, history &amp; interests <Icon name="arrow" className="h-4 w-4" />
        </Link>
        <div>
        <button
          type="button"
          onClick={logout}
          className="mt-5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
        >
          Sign out / change email
        </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-2xl shadow-teal-900/10 sm:p-9">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600/10 text-teal-700">
          <Icon name="mail" className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Customer Login</h2>
          <p className="text-sm text-slate-500">Verify your email with an OTP code to send messages.</p>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}
      {info && !error && (
        <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-800">
          {info}
        </div>
      )}

      {step === "email" ? (
        <form onSubmit={sendOtp} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="cust-email" className="mb-1.5 block text-sm font-bold text-slate-700">Your email address *</label>
            <input
              id="cust-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="you@example.com"
              autoComplete="email"
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-teal-600/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Sending OTP…
              </>
            ) : (
              <>
                <Icon name="mail" className="h-5 w-5" /> Send OTP
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="cust-otp" className="mb-1.5 block text-sm font-bold text-slate-700">Enter 6-digit OTP *</label>
            <input
              id="cust-otp"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              placeholder="123456"
              className={`${inputCls} text-center text-2xl font-extrabold tracking-[0.5em]`}
              autoComplete="one-time-code"
              autoFocus
            />
            <p className="mt-1.5 text-xs text-slate-400">
              Code sent to <strong className="text-slate-600">{email}</strong>. Valid for 10 minutes.
            </p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-teal-600/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Verifying…
              </>
            ) : (
              <>
                <Icon name="check" className="h-5 w-5" /> Verify OTP
              </>
            )}
          </button>
          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setError("");
                setInfo("");
              }}
              className="font-bold text-slate-500 hover:text-slate-800"
            >
              ← Change email
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={sendOtp}
              className="font-bold text-teal-700 hover:text-teal-800 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
