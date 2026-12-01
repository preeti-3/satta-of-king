import { defaultHomePageData } from "./default-data";
import { RESULT_GAMES, RESULT_GAME_KEYS } from "./game-config";
import { connectToDatabase } from "./mongodb";
import { getLuckyResultModel } from "./models/lucky-result";
import { SiteContent } from "./models/site-content";
import type { HomePageData } from "./types";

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
    return defaultHomePageData;
  }

  try {
    const now = new Date();
    const istParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      istParts.find((item) => item.type === type)?.value || "";
    const today = `${part("year")}-${part("month")}-${part("day")}`;
    const yesterdayDate = new Date(`${today}T00:00:00+05:30`);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(yesterdayDate);
    const monthPrefix = today.slice(0, 7);

    const [storedContent, resultDocuments] = await Promise.all([
      process.env.MONGODB_URI
        ? connectToDatabase().then(() => SiteContent.findOne({ key: "homepage" }).lean())
        : Promise.resolve(null),
      process.env.EXTRA_GAMES_MONGODB_URI
        ? getLuckyResultModel().then((model) => model.find({
            game: { $in: RESULT_GAME_KEYS },
            date: { $gte: yesterday < `${monthPrefix}-01` ? yesterday : `${monthPrefix}-01`, $lte: `${monthPrefix}-31` },
          }).sort({ updatedAt: 1 }).lean())
        : Promise.resolve([]),
    ]);
    const content = storedContent as StoredHomePageContent | null;
    const results = resultDocuments as unknown as Array<{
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
    const daysInMonth = new Date(
      Number(today.slice(0, 4)),
      Number(today.slice(5, 7)),
      0,
    ).getDate();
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
      hero: { ...defaultHomePageData.hero, ...content?.hero },
      seo: { ...defaultHomePageData.seo, ...content?.seo },
      contact: { ...defaultHomePageData.contact, ...content?.contact },
      updatedAt: latestUpdate
        ? new Intl.DateTimeFormat("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
          }).format(latestUpdate)
        : content?.updatedAtLabel || defaultHomePageData.updatedAt,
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
    return defaultHomePageData;
  }
}
