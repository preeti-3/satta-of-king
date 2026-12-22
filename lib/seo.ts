import type { Metadata } from "next";
import { resolveLiveCopy } from "./site-copy";

export function createPageMetadata(
  content: { title: string; description: string },
  now = new Date(),
): Metadata {
  const title = resolveLiveCopy(content.title, now);
  const description = resolveLiveCopy(content.description, now);
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { card: "summary", title, description },
  };
}
