"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "../components/Icons";
import { showError, toastSuccess } from "../components/swal";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already logged in? Go straight to the dashboard.
  useEffect(() => {
    const t = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();
        if (data.authed) router.replace("/dashboard");
      } catch {
        /* not logged in — stay on login page */
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Invalid credentials");
      showError("Invalid credentials", "Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        toastSuccess("Welcome back!", "Login successful — opening your dashboard.");
        router.push("/dashboard");
        router.refresh();
        return;
      }
      // Invalid email/password -> show error and stay on the login page
      setError(data.error || "Invalid credentials");
      showError("Invalid credentials", "The email or password you entered is incorrect. Please try again.");
      setPassword("");
    } catch {
      setError("Invalid credentials");
      showError("Invalid credentials", "Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-700 px-4 py-10">
      <div className="dot-pattern pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-emerald-300/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="rounded-[2rem] bg-white p-8 shadow-2xl shadow-teal-950/30 sm:p-10">
          <div className="text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-lg shadow-teal-600/30">
              <Icon name="cross" className="h-8 w-8" />
            </span>
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">Admin Login</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              Shah Clinic &amp; Medical Store Dashboard
              <span className="block">Authorized staff only — enter your email and password.</span>
            </p>
          </div>

          {error && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5" role="alert">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-500 text-white">
                <Icon name="x" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-extrabold leading-tight text-red-700">{error}</p>
                <p className="text-[13px] leading-snug text-red-600">Please check your email and password and try again.</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-slate-700">Email</label>
              <div className="relative">
                <Icon name="mail" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3.5 pl-12 pr-4 text-[15px] outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-slate-700">Password</label>
              <div className="relative">
                <Icon name="shield" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3.5 pl-12 pr-12 text-[15px] outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-teal-700"
                >
                  <Icon name="eye" className="h-5 w-5" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-teal-600/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Checking…
                </>
              ) : (
                <>
                  <Icon name="check" className="h-5 w-5" /> Login to Dashboard
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-dashed border-slate-200 pt-5 text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:text-teal-800">
              <Icon name="home" className="h-4 w-4" /> Back to website
            </Link>
            <p className="mt-3 text-[12px] leading-relaxed text-slate-400">
              Protected area. Unauthorised access attempts will be denied.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
