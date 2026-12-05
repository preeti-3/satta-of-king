import { defaultHomePageData } from "./default-data";
import { RESULT_GAMES } from "./game-config";
import { connectToDatabase } from "./mongodb";
import { getResultRecords } from "./results";
import { SiteContent } from "./models/site-content";
import type { HomePageData } from "./types";
import { istDateKey, visibleChartDays } from "./result-dates";

function unavailableResults(): HomePageData {
  const month = istDateKey().slice(0, 7);
  const days = visibleChartDays(month);
  return {
    ...defaultHomePageData,
    resultsUnavailable: true,
    updatedAt: "Results temporarily unavailable",
    games: RESULT_GAMES.map((game, index) => ({ name: game.name, time: game.time, yesterday: "--", today: null, featured: index < 6 })),
    chartMonthKey: month,
    chartHeaders: RESULT_GAMES.map(game => game.name),
    chartRows: Array.from({ length: days }, (_, index) => ({
      date: `${String(index + 1).padStart(2, "0")}-${month.slice(5)}`,
      values: RESULT_GAMES.map(() => "--"),
    })),
  };
}

type StoredHomePageContent = {
  hero?: Partial<HomePageData["hero"]>;
  seo?: Partial<HomePageData["seo"]>;
  contact?: Partial<HomePageData["contact"]>;
  updatedAtLabel?: string;
  content?: Partial<HomePageData["content"]>;
  faqs?: HomePageData["faqs"];
  reviews?: HomePageData["reviews"];
};

export async function getHomePageData(): Promise<HomePageData> {
  if (!process.env.EXTRA_GAMES_MONGODB_URI && !process.env.MONGODB_URI) {
    return unavailableResults();
  }

  try {
    const now = new Date();
    const today = istDateKey(now);
    const yesterday = istDateKey(new Date(new Date(`${today}T00:00:00+05:30`).getTime() - 86400000));
    const monthPrefix = today.slice(0, 7);

    const [storedContent, resultDocuments] = await Promise.all([
      process.env.MONGODB_URI
        ? connectToDatabase().then(() => SiteContent.findOne({ key: "homepage" }).lean()).catch(() => null)
        : Promise.resolve(null),
      process.env.EXTRA_GAMES_MONGODB_URI
        ? getResultRecords(yesterday < `${monthPrefix}-01` ? yesterday : `${monthPrefix}-01`, today)
          .catch(() => null)
        : Promise.resolve(null),
    ]);
    const content = storedContent as StoredHomePageContent | null;
    const results = (resultDocuments ?? []) as Array<{
      game: string;
      date: string;
      resultNumber: string;
      updatedAt?: Date;
    }>;
    const resultByGameAndDate = new Map(
      results.map((result) => [`${result.game}|${result.date}`, result]),
    );
    const games: HomePageData["games"] = RESULT_GAMES.map((game, index) => ({
      name: game.name,
      time: game.time,
      yesterday:
        resultByGameAndDate.get(`${game.key}|${yesterday}`)?.resultNumber || "--",
      today: resultByGameAndDate.get(`${game.key}|${today}`)?.resultNumber || null,
      featured: index < 6,
    }));
    const chartHeaders = RESULT_GAMES.map((game) => game.name);
    const daysInMonth = visibleChartDays(monthPrefix, today);
    const chartRows = Array.from({ length: daysInMonth }, (_, index) => {
      const day = String(index + 1).padStart(2, "0");
      const date = `${monthPrefix}-${day}`;
      return {
        date: `${day}-${today.slice(5, 7)}`,
        values: RESULT_GAMES.map(
          (game) =>
            resultByGameAndDate.get(`${game.key}|${date}`)?.resultNumber || "--",
        ),
      };
    });
    const latestUpdate = results.reduce<Date | null>((latest, result) => {
      if (!result.updatedAt) return latest;
      const updatedAt = new Date(result.updatedAt);
      return !latest || updatedAt > latest ? updatedAt : latest;
    }, null);

    return {
      ...defaultHomePageData,
      resultsUnavailable: resultDocuments === null,
      hero: { ...defaultHomePageData.hero, ...content?.hero },
      seo: { ...defaultHomePageData.seo, ...content?.seo },
      contact: { ...defaultHomePageData.contact, ...content?.contact },
      updatedAt: latestUpdate
        ? new Intl.DateTimeFormat("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
          }).format(latestUpdate)
        : resultDocuments === null ? "Results temporarily unavailable" : content?.updatedAtLabel || "No results published yet",
      games,
      chartMonthKey: monthPrefix,
      chartHeaders,
      chartRows,
      content: { ...defaultHomePageData.content, ...content?.content },
      faqs: content?.faqs?.length
        ? (content.faqs as HomePageData["faqs"])
        : defaultHomePageData.faqs,
      reviews: content?.reviews?.length
        ? (content.reviews as HomePageData["reviews"])
        : defaultHomePageData.reviews,
    };
  } catch (error) {
    console.error("Falling back to local homepage content:", error);
    return unavailableResults();
  }
}
