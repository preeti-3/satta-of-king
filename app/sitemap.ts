import { getResultCatalog } from "@/lib/results";
import { buildSitemap } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  return buildSitemap(await getResultCatalog());
}
