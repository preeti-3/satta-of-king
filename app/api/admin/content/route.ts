import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSiteContent } from "@/lib/site-content";
import { formatResultTime, resultGameKey } from "@/lib/result-catalog";
import type { HomePageData } from "@/lib/types";
import { connectToDatabase } from "@/lib/mongodb";
import { SiteContent } from "@/lib/models/site-content";

const clean = (value: unknown, maxLength: number) =>
  String(value || "").replace(/[<>]/g, "").trim().slice(0, maxLength);

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await getSiteContent());
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.MONGODB_URI) return NextResponse.json({ error: "MONGODB_URI is not configured for site content" }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  if (["markets", "sections", "khaiwalSchedule"].some(key => body[key] !== undefined && (!Array.isArray(body[key]) || body[key].some((item: unknown) => !item || typeof item !== "object" || Array.isArray(item))))) {
    return NextResponse.json({ error: "Markets, content sections and schedules must contain valid entries" }, { status: 400 });
  }

  let current;
  try { current = await getSiteContent(); }
  catch { return NextResponse.json({ error: "Unable to load site content" }, { status: 503 }); }

  const hero = {
    title: clean(body.hero?.title, 180),
    description: clean(body.hero?.description, 1200),
  };
  const seo = {
    title: clean(body.seo?.title, 180),
    description: clean(body.seo?.description, 500),
    keywords: clean(body.seo?.keywords, 500),
    image: clean(body.seo?.image, 2000),
  };
  if (seo.image && !/^https?:\/\/[^\s]+$/i.test(seo.image)) {
    return NextResponse.json({ error: "Meta image must be an HTTP or HTTPS URL" }, { status: 400 });
  }
  const contact = {
    khaiwalName: clean(body.contact?.khaiwalName, 100),
    paymentNumber: clean(body.contact?.paymentNumber, 50),
    whatsappNumber: clean(body.contact?.whatsappNumber, 50),
    headline: clean(body.contact?.headline, 180),
    paymentOptions: clean(body.contact?.paymentOptions, 300),
    jodiRate: clean(body.contact?.jodiRate, 100),
    harufRate: clean(body.contact?.harufRate, 100),
    note: clean(body.contact?.note, 500),
  };
  if (contact.whatsappNumber && !/^\+?[\d\s()-]{7,50}$/.test(contact.whatsappNumber)) {
    return NextResponse.json({ error: "Enter a valid WhatsApp number" }, { status: 400 });
  }
  const content = {
    title: clean(body.content?.title, 180),
    body: (Array.isArray(body.content?.body) ? body.content.body : []).map((item: unknown) => clean(item, 3000)).filter(Boolean).slice(0, 10),
  };
  const faqs = (Array.isArray(body.faqs) ? body.faqs : []).map((faq: { question?: unknown; answer?: unknown }) => ({
    question: clean(faq?.question, 300),
    answer: clean(faq?.answer, 2000),
  })).filter((faq: { question: string; answer: string }) => faq.question && faq.answer).slice(0, 20);
  const reviews = (Array.isArray(body.reviews) ? body.reviews : []).map((review: { name?: unknown; location?: unknown; quote?: unknown; rating?: unknown }) => ({
    name: clean(review?.name, 100),
    location: clean(review?.location, 100),
    quote: clean(review?.quote, 1000),
    rating: Math.min(5, Math.max(1, Number(review?.rating) || 5)),
  })).filter((review: { name: string; quote: string }) => review.name && review.quote).slice(0, 12);

  const paragraphs = (value: unknown) => (Array.isArray(value) ? value : []).map(item => clean(item, 3000)).filter(Boolean).slice(0, 40);
  const sections: HomePageData["sections"] = (Array.isArray(body.sections) ? body.sections : current.sections).map((section: { id?: unknown; title?: unknown; body?: unknown }, index: number) => ({
    id: clean(section.id, 80) || `section-${index}`, title: clean(section.title, 180), body: paragraphs(section.body),
  }));
  const disclaimer = body.disclaimer ? {
    title: clean(body.disclaimer.title, 180), body: paragraphs(body.disclaimer.body), policyLabel: clean(body.disclaimer.policyLabel, 180),
  } : current.disclaimer;
  const markets: HomePageData["markets"] = (Array.isArray(body.markets) ? body.markets : current.markets).map((game: { key?: unknown; name?: unknown; time?: unknown; showOnHome?: unknown }) => ({
    key: resultGameKey(clean(game.key, 80) || clean(game.name, 100)), name: clean(game.name, 100),
    time: formatResultTime(game.time), showOnHome: game.showOnHome === true,
  }));
  const khaiwalSchedule: HomePageData["khaiwalSchedule"] = (Array.isArray(body.khaiwalSchedule) ? body.khaiwalSchedule : current.khaiwalSchedule).map((game: { name?: unknown; time?: unknown }) => ({ name: clean(game.name, 100), time: formatResultTime(game.time) }));
  if (!markets.length || markets.length > 100 || markets.some(game => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(game.key) || !game.name || game.time === "Time unavailable") || new Set(markets.map(game => game.key)).size !== markets.length || new Set(markets.map(game => resultGameKey(game.name))).size !== markets.length) {
    return NextResponse.json({ error: "Enter unique market names and keys, and valid times such as 01:40 PM" }, { status: 400 });
  }
  if (sections.length > 20 || sections.some(section => !/^[a-z0-9-]+$/.test(section.id) || !section.title || !section.body.length) || new Set(sections.map(section => section.id)).size !== sections.length) {
    return NextResponse.json({ error: "Complete each content section with a unique ID, title and paragraph" }, { status: 400 });
  }
  if (!disclaimer.title || !disclaimer.body.length || !disclaimer.policyLabel || khaiwalSchedule.length > 100 || khaiwalSchedule.some(game => !game.name || game.time === "Time unavailable")) {
    return NextResponse.json({ error: "Complete the disclaimer and enter valid schedule names and times" }, { status: 400 });
  }

  if (!hero.title || !hero.description || !seo.title || !seo.description || !contact.khaiwalName || !content.title || !content.body.length || !faqs.length) {
    return NextResponse.json({ error: "Complete the title, description, about content and at least one FAQ" }, { status: 400 });
  }

  try {
    await connectToDatabase();
    await SiteContent.findOneAndUpdate(
      { key: "homepage" },
      { $set: { hero, seo, contact, content, faqs, reviews, markets, sections, disclaimer, khaiwalSchedule }, $unset: { announcement: "" }, $setOnInsert: { key: "homepage" } },
      { upsert: true, runValidators: true },
    );
    revalidatePath("/");
    revalidatePath("/chart", "layout");
    revalidatePath("/disclaimer");
    return NextResponse.json({ ok: true, content: await getSiteContent() });
  } catch (error) {
    console.error("Admin content update failed:", error);
    return NextResponse.json({ error: "Unable to save content to MongoDB" }, { status: 500 });
  }
}
