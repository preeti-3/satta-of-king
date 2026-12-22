import { createPageMetadata } from "@/lib/seo";
import LiveResultsBoard from "@/components/live-results-board";
import { getFastResults } from "@/lib/fast-results";
import { gamesForDate } from "@/lib/fast-results-parser";
import catalog from "@/lib/fast-games.json";
import { istDateKey } from "@/lib/result-dates"; 

export const dynamic = "force-dynamic";
export const revalidate = 0;
export function generateMetadata() {
  return createPageMetadata({
    title: "Live Satta King Results – {{date}} | Satta Of King",
    description: "Check declared Satta King results for {{date}}, yesterday's numbers, and IST market timings for all available games.",
  });
}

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
    <main className="bg-paper pb-10 text-ink">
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
