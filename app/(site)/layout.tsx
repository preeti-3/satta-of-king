import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

// Public pages share navigation; admin and API routes stay outside this layout.
export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />
      <div className="min-w-0 flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
