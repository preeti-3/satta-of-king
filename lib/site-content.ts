import { connectToDatabase } from "./mongodb";
import { SiteContent } from "./models/site-content";
import { getDefaultHomePageData } from "./default-data";
import type { HomePageData } from "./types";

export type EditableSiteContent = Pick<HomePageData, "hero" | "seo" | "contact" | "content" | "faqs" | "reviews" | "markets" | "sections" | "disclaimer" | "khaiwalSchedule">;

export async function getSiteContent(): Promise<EditableSiteContent> {
  if (!await connectToDatabase()) throw new Error("MONGODB_URI is not configured");
  const { hero, seo, contact, content, faqs, reviews, markets, sections, disclaimer, khaiwalSchedule } = getDefaultHomePageData();
  const initial: EditableSiteContent = { hero, seo, contact, content, faqs, reviews, markets, sections, disclaimer, khaiwalSchedule };
  let doc = await SiteContent.findOne({ key: "homepage" }).select("-__v -_id").lean();
  // Bootstrap existing site copy once; normal feed refreshes never write site content.
  if (!doc) {
    try {
      doc = await SiteContent.findOneAndUpdate(
        { key: "homepage" }, { $setOnInsert: initial },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ).select("-__v -_id").lean();
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      doc = await SiteContent.findOne({ key: "homepage" }).select("-__v -_id").lean();
    }
  }
  if (!doc) throw new Error("Unable to load site content");
  const stored = JSON.parse(JSON.stringify(doc)) as Partial<EditableSiteContent>;
  const missing = (Object.keys(initial) as (keyof EditableSiteContent)[]).filter(key => stored[key] === undefined);
  await Promise.all(missing.map(key => SiteContent.updateOne({ key: "homepage", [key]: { $exists: false } }, { $set: { [key]: initial[key] } })));
  return {
    ...initial, ...stored,
    hero: { ...hero, ...stored.hero }, seo: { ...seo, ...stored.seo }, contact: { ...contact, ...stored.contact },
    content: stored.content ?? content, disclaimer: stored.disclaimer ?? disclaimer,
    markets: stored.markets ?? markets, sections: stored.sections ?? sections,
    khaiwalSchedule: stored.khaiwalSchedule ?? khaiwalSchedule,
    faqs: stored.faqs ?? faqs, reviews: stored.reviews ?? reviews,
  };
}
