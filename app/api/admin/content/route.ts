import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getHomePageData } from "@/lib/content";
import { connectToDatabase } from "@/lib/mongodb";
import { SiteContent } from "@/lib/models/site-content";

const clean = (value: unknown, maxLength: number) =>
  String(value || "").replace(/[<>]/g, "").trim().slice(0, maxLength);

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await getHomePageData());
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.MONGODB_URI) return NextResponse.json({ error: "MONGODB_URI is not configured for site content" }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });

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

  if (!hero.title || !hero.description || !seo.title || !seo.description || !contact.khaiwalName || !content.title || !content.body.length || !faqs.length) {
    return NextResponse.json({ error: "Complete the title, description, about content and at least one FAQ" }, { status: 400 });
  }

  try {
    await connectToDatabase();
    await SiteContent.findOneAndUpdate(
      { key: "homepage" },
      { $set: { hero, seo, contact, content, faqs, reviews }, $unset: { announcement: "" }, $setOnInsert: { key: "homepage" } },
      { upsert: true, runValidators: true },
    );
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin content update failed:", error);
    return NextResponse.json({ error: "Unable to save content to MongoDB" }, { status: 500 });
  }
}
