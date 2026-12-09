"use client";

import { useEffect, useState } from "react";
import { istDateKey } from "@/lib/result-dates";

type ResultRow = { key: string; name: string; resultNumber: string };

const inputClass = "mt-1.5 min-h-12 w-full rounded-xl border border-brand-300 bg-white px-4 text-base text-ink outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";

export default function AdminResultEditor() {
  const [date, setDate] = useState(istDateKey);
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [game, setGame] = useState("");
  const [resultNumber, setResultNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const refresh = () => setRevision(value => value + 1);
    window.addEventListener("site-content-saved", refresh);
    return () => window.removeEventListener("site-content-saved", refresh);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setGame("");
    setResultNumber("");
    fetch(`/api/admin/results?date=${encodeURIComponent(date)}`)
      .then(async (response) => {
        const body = await response.json();
        if (response.status === 401) { window.location.href = "/admin/login"; return null; }
        if (!response.ok) throw new Error(body.error || "Unable to load results");
        return body as { games: ResultRow[]; unavailableMarkets?: string[] };
      })
      .then((body) => { if (active && body) { setRows(body.games); setError(body.unavailableMarkets?.length ? `Feed unavailable for ${body.unavailableMarkets.join(", ")}. You can still save a manual result.` : ""); } })
      .catch((failure) => { if (active) setError(failure instanceof Error ? failure.message : "Unable to load results"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [date, revision]);

  const selectGame = (key: string) => {
    setGame(key);
    const saved = rows.find((row) => row.key === key);
    setResultNumber(saved?.resultNumber ?? "");
    setMessage("");
  };

  const reset = () => {
    setGame("");
    setResultNumber("");
    setMessage("");
    setError("");
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/results", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game, resultNumber, date }),
      });
      const body = await response.json();
      if (response.status === 401) { window.location.href = "/admin/login"; return; }
      if (!response.ok) throw new Error(body.error || "Unable to save result");
      setRows((current) => current.map((row) => row.key === game ? { ...row, resultNumber } : row));
      setMessage(`${rows.find((item) => item.key === game)?.name ?? "Game"} result ${body.updated ? "updated" : "added"} for ${date}.`);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to save result");
    } finally {
      setSaving(false);
    }
  };

  const existing = rows.some((row) => row.key === game && row.resultNumber);

  return (
    <section className="rounded-2xl border border-brand-200 bg-brand-950 p-5 text-white shadow-card sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-brand-300">Data manager</p>
          <h2 className="mt-2 font-display text-xl font-extrabold sm:text-2xl">Add or update results</h2>
        </div>
        <button type="button" onClick={reset} className="min-h-11 rounded-full bg-white/10 px-4 text-sm font-bold hover:bg-white/20">New entry</button>
      </div>
      {error && <p role="alert" className="mt-5 rounded-lg border border-red-300 bg-red-950/50 p-3 text-sm font-semibold text-red-100">{error}</p>}
      {message && <p aria-live="polite" className="mt-5 rounded-lg border border-emerald-400 bg-emerald-950/50 p-3 text-sm font-semibold text-emerald-100">{message}</p>}
      <form onSubmit={save} className="mt-6 grid gap-5">
        <label className="block text-sm font-bold">Game *
          <select required disabled={loading} value={game} onChange={(event) => selectGame(event.target.value)} className={inputClass}>
            <option value="">{loading ? "Loading games…" : "Select Game"}</option>
            {rows.map((item) => <option key={item.key} value={item.key}>{item.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-bold">Result Number *
          <input required inputMode="numeric" pattern="[0-9]{2}" maxLength={2} placeholder="Enter two digit result" value={resultNumber} onChange={(event) => setResultNumber(event.target.value.replace(/\D/g, "").slice(0, 2))} className={inputClass} />
        </label>
        <label className="block text-sm font-bold">Date *
          <input required type="date" value={date} max={istDateKey()} onChange={(event) => { setDate(event.target.value); setMessage(""); }} className={inputClass} />
        </label>
        <button type="submit" disabled={loading || saving || !game || !/^\d{2}$/.test(resultNumber)} className="min-h-12 rounded-full bg-brand-500 px-5 font-extrabold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50">
          {saving ? "Saving…" : existing ? "Update Result" : "Add Result"}
        </button>
      </form>
    </section>
  );
}
