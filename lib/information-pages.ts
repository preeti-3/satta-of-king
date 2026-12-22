import templates from "@/content/information-pages";
import { resolveLiveCopy } from "./site-copy";

export type InformationBlock =
  | { type: "heading" | "paragraph"; text: string }
  | { type: "list"; items: string[] };

export type InformationPageContent = {
  title: string;
  description: string;
  heading: string;
  blocks: InformationBlock[];
};

export function getInformationPage(slug: keyof typeof templates, now = new Date()): InformationPageContent {
  const page: InformationPageContent = templates[slug];
  const resolve = (text: string) => resolveLiveCopy(text, now);
  return {
    title: resolve(page.title),
    description: resolve(page.description),
    heading: resolve(page.heading),
    blocks: page.blocks.map(block => block.type === "list"
      ? { type: "list", items: block.items.map(resolve) }
      : { type: block.type, text: resolve(block.text) }),
  };
}
