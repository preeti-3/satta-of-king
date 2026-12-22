import { getDefaultHomePageData } from "./default-data";
import { resolveLiveCopy } from "./site-copy";
import { getSiteContent } from "./site-content";
import { getResultFeed } from "./results";
import type { HomePageData } from "./types";
import { istDateKey, visibleChartDays } from "./result-dates";
import { cache } from "react";

export const getHomePageData = cache(async (): Promise<HomePageData> => {
  const now = new Date();
  const today = istDateKey(now);
  const yesterday = istDateKey(new Date(new Date(`${today}T00:00:00+05:30`).getTime() - 86400000));
  const month = today.slice(0, 7);
  const [stored, feed] = await Promise.all([
    getSiteContent().catch(() => null),
    getResultFeed(yesterday < `${month}-01` ? yesterday : `${month}-01`, today).catch(() => null),
  ]);
  const defaults = getDefaultHomePageData(now);
  const content = stored ?? defaults;
  const markets = feed?.games ?? content.markets;
  const records = feed?.records ?? [];
  const results = new Map(records.map(row => [`${row.game}|${row.date}`, row.resultNumber]));
  const featuredGames = markets.map((game, index) => ({
    name: game.name, time: game.time, featured: index < 6,
    yesterday: results.get(`${game.key}|${yesterday}`) ?? "--",
    today: results.get(`${game.key}|${today}`) ?? null,
  }));
  const latestUpdate = records.reduce<Date | null>((latest, row) => {
    const updated = row.updatedAt ? new Date(row.updatedAt) : null;
    return updated && !Number.isNaN(updated.getTime()) && (!latest || updated > latest) ? updated : latest;
  }, null);
  const resolve = (text: string) => resolveLiveCopy(text, now);
  return {
    ...defaults, ...content,
    markets,
    resultsUnavailable: !feed || feed.unavailableMarkets.length === markets.length,
    unavailableMarkets: feed?.unavailableMarkets ?? markets.map(game => game.name),
    hero: { title: resolve(content.hero.title), description: resolve(content.hero.description) },
    seo: { ...content.seo, title: resolve(content.seo.title), description: resolve(content.seo.description) },
    content: { title: resolve(content.content.title), body: content.content.body.map(resolve) },
    sections: content.sections.map(section => ({ ...section, title: resolve(section.title), body: section.body.map(resolve) })),
    disclaimer: { ...content.disclaimer, title: resolve(content.disclaimer.title), body: content.disclaimer.body.map(resolve) },
    faqs: content.faqs.map(faq => ({ question: resolve(faq.question), answer: resolve(faq.answer) })),
    games: featuredGames.filter((_, index) => markets[index].showOnHome),
    featuredGames,
    chartMonthKey: month,
    chartHeaders: markets.map(game => game.name),
    chartRows: Array.from({ length: visibleChartDays(month, today) }, (_, index) => {
      const day = String(index + 1).padStart(2, "0");
      return { date: `${day}-${month.slice(5)}`, values: markets.map(game => results.get(`${game.key}|${month}-${day}`) ?? "--") };
    }),
    updatedAt: latestUpdate
      ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(latestUpdate)
      : !feed ? "Results temporarily unavailable" : "No results published yet",
  };
});
