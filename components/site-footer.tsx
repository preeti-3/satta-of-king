import Link from "next/link";
import FooterLinks from "./footer-links";

export default function SiteFooter() {
  return (
    <footer className="bg-slate-900 py-7 text-white">
      <div className="page-shell text-center">
        <Link href="/" className="font-display text-sm font-extrabold">SATTA OF KING</Link>
        <p className="mx-auto mt-2 max-w-3xl text-sm leading-5 text-brand-200 sm:text-xs">
          18+ · Information and historical reference only. We do not accept
          wagers, facilitate gameplay, or guarantee future results.
        </p>
        <FooterLinks />
      </div>
    </footer>
  );
}
