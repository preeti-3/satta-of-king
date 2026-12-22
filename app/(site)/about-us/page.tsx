import InformationPage from "@/components/information-page";
import { getInformationPage } from "@/lib/information-pages";
import { createPageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return createPageMetadata(getInformationPage("about-us"));
}

export default function Page() {
  return <InformationPage page={getInformationPage("about-us")} />;
}
