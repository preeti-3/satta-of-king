import HomePage from "@/components/home-page";
import { getHomePageData } from "@/lib/content";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getHomePageData();
  const images = seo.image ? [seo.image] : [];
  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords.split(",").map((keyword) => keyword.trim()).filter(Boolean),
    openGraph: { title: seo.title, description: seo.description, images },
    twitter: { card: images.length ? "summary_large_image" : "summary", title: seo.title, description: seo.description, images },
  };
}

export default async function Page() {
  const data = await getHomePageData();
  return <HomePage data={data} />;
}
