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
  return {
    ...initial, ...stored,
    hero: { ...hero, ...stored.hero }, seo: { ...seo, ...stored.seo }, contact: { ...contact, ...stored.contact },
    content: stored.content ?? content, disclaimer: stored.disclaimer ?? disclaimer,
    markets: stored.markets ?? markets, sections: stored.sections ?? sections,
    khaiwalSchedule: stored.khaiwalSchedule ?? khaiwalSchedule,
    faqs: stored.faqs ?? faqs, reviews: stored.reviews ?? reviews,
  };
}
