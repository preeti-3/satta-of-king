import { createPageMetadata } from "@/lib/seo";
import LiveResultsBoard from "@/components/live-results-board";
import { LiveResultsGuide, LiveResultsIntro } from "@/components/live-results-content";
import { getFastResults } from "@/lib/fast-results";
import { gamesForDate } from "@/lib/fast-results-parser";
import catalog from "@/lib/fast-games.json";
import { istDateKey } from "@/lib/result-dates";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export function generateMetadata() {
  return createPageMetadata({
    title: "Satta King Live Results Today – {{date}} | All 118+ Markets Fast Update",
    description: "Check 118+ Satta King markets for {{date}} in one searchable live board. View yesterday's declared numbers, today's updates, IST timings and historical chart links.",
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
        <LiveResultsIntro />
        <section aria-labelledby="live-board-title" className="mt-7 border-t border-slate-200 pt-6 sm:mt-9">
          <h2 id="live-board-title" className="mx-auto max-w-5xl font-display text-lg font-extrabold leading-snug text-brand-950 sm:text-xl">
            Timewise Superfast Satta King Live Results (Yesterday &amp; Today)
          </h2>
          <LiveResultsBoard
            games={games}
            today={today}
            yesterday={yesterday}
            fetchedAt={snapshot?.fetchedAt ?? null}
            sourceUpdatedAt={snapshot?.sourceUpdatedAt ?? null}
            stale={stale}
            unavailable={unavailable}
          />
        </section>
        <LiveResultsGuide today={today} />
      </div>
    </main>
  );
}
