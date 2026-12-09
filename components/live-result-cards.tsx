"use client";

import { useEffect, useState } from "react";
import type { HomePageData } from "@/lib/types";
import {
  getFeaturedResult,
  getUpcomingGames,
  isPublishedResult,
} from "@/lib/result-highlights";
import { hindiGameName } from "@/lib/game-labels";

export default function LiveResultCards({ data }: { data: HomePageData }) {
  const [games, setGames] = useState(data.games);
  const [featuredGames, setFeaturedGames] = useState(
    data.featuredGames ?? data.games,
  );
  const [now, setNow] = useState<Date | null>(null);
  const [refreshFailed, setRefreshFailed] = useState(
    Boolean(data.resultsUnavailable),
  );
  useEffect(() => {
    setGames(data.games);
    setFeaturedGames(data.featuredGames ?? data.games);
  }, [data.games, data.featuredGames]);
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
            setFeaturedGames(next.featuredGames ?? next.games);
            setRefreshFailed(Boolean(next.resultsUnavailable));
            window.dispatchEvent(
              new CustomEvent("results-refreshed", { detail: next }),
            );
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
  const game = now
    ? getFeaturedResult(featuredGames, now)
    : (featuredGames.find((item) => isPublishedResult(item.today)) ?? null);
  const published = isPublishedResult(game?.today);
  const upcoming = now ? getUpcomingGames(games, now)[0] : null;

  return (
    <section
      aria-label="Today's featured result"
      className="mx-auto mt-5 max-w-2xl sm:mt-6"
    >
      <div className="relative flex overflow-hidden rounded-2xl border-2 border-violet-300 bg-violet-100 p-0 text-center text-violet-900 shadow-sm">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-violet-500 to-orange-400"
        />
        <div
          aria-live="polite"
          aria-atomic="true"
          className="min-w-0 flex-1 bg-violet-100 px-2 py-5 sm:px-5"
        >
          <h2
            lang="hi"
            className="flex min-h-10 items-center justify-center break-words text-2xl font-extrabold leading-snug sm:text-3xl"
          >
            {game
              ? hindiGameName(game.name)
              : now
                ? "परिणाम की प्रतीक्षा"
                : "परिणाम लोड हो रहा है"}
          </h2>
          <p className="mt-1 flex items-start justify-center text-base font-bold uppercase leading-6 sm:min-h-6">
            {game?.name ?? "Result awaited"}
          </p>
          {published ? (
            <p className="mx-auto mt-2 flex h-20 w-24 items-center justify-center rounded-xl border border-violet-200 bg-white font-display text-5xl font-extrabold leading-none tabular-nums">
              {game?.today}
            </p>
          ) : (
            <p className="mx-auto mt-2 flex h-20 w-24 items-center justify-center rounded-xl border border-violet-200 bg-white">
              <WaitingClock />
            </p>
          )}
          <p className="mt-3 text-base font-semibold">
            {game ? `${game.time} IST` : "Today's market update"}
          </p>
          {!published && refreshFailed && (
            <p className="mt-2 text-sm font-bold">
              Results unavailable. Retrying…
            </p>
          )}
        </div>
        <section
          id="upcoming"
          aria-label="Next upcoming game"
          className="min-w-0 flex-1 bg-amber-100 text-orange-900 scroll-mt-24 border-l border-amber-300 px-2 py-5 sm:px-5"
        >
          {upcoming ? (
            <>
              <h3
                lang="hi"
                className="flex min-h-10 items-center justify-center break-words text-2xl font-extrabold leading-snug sm:text-3xl"
              >
                {hindiGameName(upcoming.game.name)}
              </h3>
              <p className="mt-1 flex items-start justify-center text-base font-bold uppercase leading-6 sm:min-h-6">
                {upcoming.game.name}
              </p>
              <div className="mx-auto mt-2 flex h-20 w-24 items-center justify-center rounded-xl border border-amber-200 bg-white">
                <WaitingClock />
              </div>
              <p className="mt-3 text-base font-semibold">
                {upcoming.game.time} IST
              </p>
              {upcoming.tomorrow && (
                <p className="mt-1 text-sm font-semibold">Tomorrow</p>
              )}
            </>
          ) : (
            <p className="mt-2 text-base">
              {now ? "No upcoming games scheduled" : "Loading next game…"}
            </p>
          )}
        </section>
      </div>
      {published && refreshFailed && (
        <p role="status" className="mt-3 text-base text-green-900">
          Showing the last loaded result. Reconnecting…
        </p>
      )}
    </section>
  );
}

function WaitingClock() {
  return (
    <>
      <img
        src="/waiting-clock.gif"
        width={56}
        height={56}
        alt="Waiting for result"
        className="h-14 w-14 motion-reduce:hidden"
      />
      <img
        src="/waiting-clock.png"
        width={56}
        height={56}
        alt="Waiting for result"
        className="hidden h-14 w-14 motion-reduce:block"
      />
    </>
  );
}
