"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CrownIcon, ShieldIcon } from "./icons";

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in");
      router.replace("/admin");
      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-brand-50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-card">
        <div className="bg-gradient-to-br from-brand-700 to-brand-950 px-6 py-7 text-center text-white">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-white/10"><CrownIcon className="h-6 w-6" /></span>
          <h1 className="mt-4 font-display text-2xl font-extrabold">Admin Control Center</h1>
          <p className="mt-1 text-sm text-brand-200">Manage homepage content securely</p>
        </div>
        <form onSubmit={submit} className="space-y-4 p-5 sm:p-6">
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
          <label className="block"><span className="mb-1.5 block text-sm font-bold text-slate-700">Username</span><input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} className="min-h-11 w-full rounded-lg border border-brand-200 px-3 text-base outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-bold text-slate-700">Password</span><input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="min-h-11 w-full rounded-lg border border-brand-200 px-3 text-base outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" /></label>
          <button disabled={loading} type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 font-extrabold text-white transition hover:bg-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-60"><ShieldIcon className="h-5 w-5" />{loading ? "Signing in…" : "Sign in"}</button>
          <a href="/" className="block min-h-11 rounded-lg px-3 py-3 text-center text-sm font-bold text-brand-700 hover:bg-brand-50">Return to website</a>
        </form>
      </div>
    </main>
  );
}
