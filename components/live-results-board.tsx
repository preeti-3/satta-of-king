"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ResultsRefresh from "./results-refresh";
import type { FastGame } from "@/lib/fast-results-parser";

function dateLabel(date: string) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }).format(new Date(`${date}T00:00:00+05:30`));
}

function updatedLabel(date: string) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(date));
}

export default function LiveResultsBoard({ games, today, yesterday, sourceUpdatedAt, fetchedAt, stale, unavailable }: {
  games: FastGame[];
  today: string;
  yesterday: string;
  sourceUpdatedAt: string | null;
  fetchedAt: string | null;
  stale: boolean;
  unavailable: boolean;
}) {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const filtered = games.filter(game => game.name.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <>
      <ResultsRefresh enabled />
      <div className="mx-auto mt-4 max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <p>{games.length} games{sourceUpdatedAt ? ` | Source updated ${updatedLabel(sourceUpdatedAt)} IST` : ""}</p>
          <button type="button" onClick={() => router.refresh()} className="min-h-11 px-3 font-bold text-brand-700 underline underline-offset-2">Refresh results</button>
        </div>
        {unavailable ? (
          <p role="status" className="mb-3 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">Results are temporarily unavailable. The game list is shown below; retrying automatically.</p>
        ) : stale && (
          <p role="status" className="mb-3 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">Updates are delayed. Showing the last saved data{fetchedAt ? ` from ${updatedLabel(fetchedAt)} IST` : ""}.</p>
        )}
        <label className="mb-3 block">
          <span className="sr-only">Search games</span>
          <input type="search" placeholder="Search games..." value={search} onChange={event => setSearch(event.target.value)} className="min-h-11 w-full rounded-md border border-slate-400 bg-white px-3 text-base" />
        </label>
        <p className="sr-only" role="status">{filtered.length} games shown</p>
        <table className="w-full table-fixed border-collapse border border-slate-400 bg-white text-center">
          <caption className="sr-only">All market results for {today} and {yesterday}</caption>
          <thead>
            <tr className="bg-blue-700 text-white">
              <th scope="col" className="w-[44%] border border-slate-400 px-1 py-3 text-sm sm:text-base">Game / time</th>
              <th scope="col" className="border border-slate-400 px-1 py-3 text-xs sm:text-sm">Yesterday<span className="mt-1 block font-normal">{dateLabel(yesterday)}</span></th>
              <th scope="col" className="border border-slate-400 px-1 py-3 text-xs sm:text-sm">Today<span className="mt-1 block font-normal">{dateLabel(today)}</span></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(game => (
              <tr key={game.key} className="bg-slate-50 even:bg-white">
                <th scope="row" className="border border-slate-400 bg-gradient-to-b from-orange-600 to-orange-400 px-2 py-3 text-sm font-extrabold text-black sm:text-base">
                  <span className="block break-words">{game.name}</span>
                  <span className="mt-1 block text-xs font-bold sm:text-sm">{game.time}</span>
                </th>
                <td className="border border-slate-400 px-1 text-xl font-extrabold tabular-nums text-black sm:text-2xl">{game.yesterday ?? <span aria-label="No result available">--</span>}</td>
                <td className="border border-slate-400 px-1 text-xl font-extrabold tabular-nums text-blue-700 sm:text-2xl">{game.today ?? <span className="text-xs font-bold text-red-600" aria-label="Waiting for result">WAIT</span>}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={3} className="p-6 text-sm text-slate-600">No games match your search.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
