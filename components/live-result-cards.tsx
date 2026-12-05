"use client";

import { useEffect, useState } from "react";
import type { HomePageData } from "@/lib/types";
import { getFeaturedResult, getUpcomingGames, isPublishedResult } from "@/lib/result-highlights";
import { hindiGameName } from "@/lib/game-labels";

export default function LiveResultCards({ data }: { data: HomePageData }) {
  const [games, setGames] = useState(data.games);
  const [now, setNow] = useState<Date | null>(null);
  const [refreshFailed, setRefreshFailed] = useState(Boolean(data.resultsUnavailable));
  useEffect(() => {
    setGames(data.games);
  }, [data.games]);
  useEffect(() => {
    const controller = new AbortController();
    let inFlight = false;
    const refresh = async () => {
      setNow(new Date());
      if (document.hidden || inFlight) return;
      inFlight = true;
      try {
        const response = await fetch("/api/content", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.ok) {
          const next: HomePageData = await response.json();
          if (!controller.signal.aborted) {
            setGames(next.games);
            setRefreshFailed(false);
            window.dispatchEvent(new CustomEvent("results-refreshed", { detail: next }));
          }
        } else {
          setRefreshFailed(true);
        }
      } catch {
        if (!controller.signal.aborted) setRefreshFailed(true);
        /* Retain the last available result if a refresh fails. */
      } finally {
        inFlight = false;
      }
    };
    void refresh();
    const timer = setInterval(refresh, 10000);
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      controller.abort();
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  const game = now ? getFeaturedResult(games, now) : games.find(item => isPublishedResult(item.today)) ?? games[0] ?? null;
  const published = isPublishedResult(game?.today);
  const upcoming = now ? getUpcomingGames(games, now)[0] : null;
  const date = now
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }).format(now)
    : "";

  return (
    <section
      aria-label="Today's featured result"
      className="mx-auto mt-5 max-w-2xl sm:mt-6"
    >
      <div className="relative flex overflow-hidden rounded-2xl border-2 border-brand-700 bg-white p-3 text-center text-brand-700 shadow-sm sm:p-5">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-brand-700"
        />
        <div aria-live="polite" aria-atomic="true" className="min-w-0 flex-1 px-1 sm:px-4">
          <p className="inline-flex min-h-12 max-w-full items-center justify-center rounded-xl border border-brand-200 bg-brand-50 px-2 py-1 text-base font-extrabold leading-5 sm:min-h-8 sm:rounded-full">Current result</p>
          <h2 lang="hi" className="mt-3 flex min-h-10 items-center justify-center break-words text-2xl font-extrabold leading-snug sm:text-3xl">
            {game ? hindiGameName(game.name) : (now ? "परिणाम की प्रतीक्षा" : "परिणाम लोड हो रहा है")}
          </h2>
          <p className="mt-1 flex min-h-12 items-start justify-center text-base font-bold uppercase leading-6 sm:min-h-6">{game?.name ?? "Result awaited"}</p>
          {published ? (
            <p className="mx-auto mt-2 flex h-20 w-24 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 font-display text-5xl font-extrabold leading-none tabular-nums">
              {game?.today}
            </p>
          ) : (
            <p className="mx-auto mt-2 flex h-20 w-24 items-center justify-center rounded-xl border border-brand-200 bg-brand-50">
              <WaitingClock />
            </p>
          )}
          <p className="mt-3 text-base font-semibold">{game ? `${game.time} IST` : "Today's market update"}</p>
          {!published && refreshFailed && <p className="mt-2 text-sm font-bold">Results unavailable. Retrying…</p>}
        </div>
        <section id="upcoming" aria-label="Next upcoming game" className="min-w-0 flex-1 scroll-mt-24 border-l border-brand-200 px-1 sm:px-4">
          <p className="inline-flex min-h-12 max-w-full items-center justify-center rounded-xl border border-brand-200 bg-brand-50 px-2 py-1 text-base font-extrabold leading-5 sm:min-h-8 sm:rounded-full">Up next</p>
          {upcoming ? <>
            <h3 lang="hi" className="mt-3 flex min-h-10 items-center justify-center break-words text-2xl font-extrabold leading-snug sm:text-3xl">{hindiGameName(upcoming.game.name)}</h3>
            <p className="mt-1 flex min-h-12 items-start justify-center text-base font-bold uppercase leading-6 sm:min-h-6">{upcoming.game.name}</p>
            <div className="mx-auto mt-2 flex h-20 w-24 items-center justify-center rounded-xl border border-brand-200 bg-brand-50"><WaitingClock /></div>
            <p className="mt-3 text-base font-semibold">{upcoming.game.time} IST</p>
            {upcoming.tomorrow && <p className="mt-1 text-sm font-semibold">Tomorrow</p>}
          </> : <p className="mt-2 text-base">{now ? "No upcoming games scheduled" : "Loading next game…"}</p>}
        </section>
      </div>
      {published && refreshFailed && <p role="status" className="mt-3 text-base text-green-900">Showing the last loaded result. Reconnecting…</p>}
      <p className="mt-3 min-h-5 text-center text-xs font-semibold text-slate-500 sm:text-sm">
        {date ? `${date} · IST` : "Indian Standard Time"}
      </p>
    </section>
  );
}

function WaitingClock() {
  return <>
    <img src="/waiting-clock.gif" width={56} height={56} alt="Waiting for result" className="h-14 w-14 motion-reduce:hidden" />
    <img src="/waiting-clock.png" width={56} height={56} alt="Waiting for result" className="hidden h-14 w-14 motion-reduce:block" />
  </>;
}
