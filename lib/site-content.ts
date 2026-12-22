import { connectToDatabase } from "./mongodb";
import { SiteContent } from "./models/site-content";
import { getDefaultHomePageData } from "./default-data";
import type { HomePageData } from "./types";

export type EditableSiteContent = Pick<HomePageData, "hero" | "seo" | "contact" | "content" | "faqs" | "reviews" | "markets" | "sections" | "disclaimer" | "khaiwalSchedule">;

export async function getSiteContent(): Promise<EditableSiteContent> {
  if (!await connectToDatabase()) throw new Error("MONGODB_URI is not configured");
  const { hero, seo, contact, content, faqs, reviews, markets, sections, disclaimer, khaiwalSchedule } = getDefaultHomePageData();
  const initial: EditableSiteContent = { hero, seo, contact, content, faqs, reviews, markets, sections, disclaimer, khaiwalSchedule };
  const doc = await SiteContent.findOne({ key: "homepage" }).select("-__v -_id").lean();
  // Public reads use defaults in memory; only explicit admin saves write content.
  if (!doc) return initial;
  const stored = JSON.parse(JSON.stringify(doc)) as Partial<EditableSiteContent>;
  const savedMarkets = stored.markets ?? markets;
  const disawar = markets.find(market => market.key === "disawer")!;
  const homeMarkets = savedMarkets.filter(market => market.key !== disawar.key);
  const galiIndex = homeMarkets.findIndex(market => market.key === "gali");
  homeMarkets.splice(galiIndex < 0 ? homeMarkets.length : galiIndex + 1, 0, {
    ...disawar,
    ...savedMarkets.find(market => market.key === disawar.key),
    time: "05:00 AM",
    showOnHome: true,
  });
  const savedHero = { ...hero, ...stored.hero };
  if (savedHero.title === "Satta King Result Today | Shri Ganesh Live Satta Result | SattaofKing.Com") {
    savedHero.title = hero.title;
  }
  const savedSeo = { ...seo, ...stored.seo };
  if (savedSeo.title === "Satta King Result Today | Shri Ganesh Live Satta Result SattaofKing.Com") {
    savedSeo.title = seo.title;
  }
  if (savedSeo.description === "Daily game results, timings and historical charts at Satta of King.") {
    savedSeo.description = seo.description;
  }
  return {
    ...initial, ...stored,
    hero: savedHero, seo: savedSeo, contact: { ...contact, ...stored.contact },
    content: stored.content ?? content, disclaimer: stored.disclaimer ?? disclaimer,
    markets: homeMarkets, sections: stored.sections ?? sections,
    khaiwalSchedule: stored.khaiwalSchedule ?? khaiwalSchedule,
    faqs: stored.faqs ?? faqs, reviews: stored.reviews ?? reviews,
  };
}
