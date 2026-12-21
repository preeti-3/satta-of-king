import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import LiveResultsBoard from "@/components/live-results-board";
import { getFastResults } from "@/lib/fast-results";
import { gamesForDate } from "@/lib/fast-results-parser";
import catalog from "@/lib/fast-games.json";
import { istDateKey } from "@/lib/result-dates"; 

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = {
  title: "Live Results - All Games | Satta Of King",
  description:
    "Live market results, yesterday's numbers and today's updates for all games from Satta King Fast.",
};

export default async function LiveResultsPage() {
  const { snapshot, unavailable } = await getFastResults();
  const today = istDateKey();
  const yesterday = istDateKey(
    new Date(new Date(`${today}T00:00:00+05:30`).getTime() - 86400000),
  );
  const games = snapshot
    ? gamesForDate(snapshot, today)
    : catalog.map((game) => ({ ...game, today: null, yesterday: null }));
  const stale =
    !snapshot ||
    Date.now() - new Date(snapshot.fetchedAt).getTime() > 180000 ||
    snapshot.date !== today;
  return (
    <main className="min-h-screen bg-paper pb-10 text-ink">
      <SiteHeader liveResultsPage />
      <div className="page-shell py-5 sm:py-7">
        <h1 className="text-center font-display text-2xl font-bold text-brand-950 sm:text-3xl">
          Live results
        </h1>
        <LiveResultsBoard
          games={games}
          today={today}
          yesterday={yesterday}
          fetchedAt={snapshot?.fetchedAt ?? null}
          sourceUpdatedAt={snapshot?.sourceUpdatedAt ?? null}
          stale={stale}
          unavailable={unavailable}
        />
      </div>
    </main>
  );
}
