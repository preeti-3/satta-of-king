import styles from "./site-header.module.css";
import Link from "next/link";
import { ChartIcon, CrownIcon } from "./icons";

export default function SiteHeader({
  chartPage = false,
  liveResultsPage = false,
}: {
  chartPage?: boolean;
  liveResultsPage?: boolean;
}) {
  return (
    <header
      className={`${styles.siteHeader} sticky top-0 z-40 pt-[env(safe-area-inset-top)] text-white`}
    >
      <div className="page-shell flex items-center justify-between gap-3 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2 rounded-lg">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/15 text-yellow-200">
            <CrownIcon className="h-5 w-5" />
          </span>
          <span className="truncate font-display text-[15px] font-extrabold leading-none tracking-[-0.03em] sm:text-lg">
            SATTA OF KING
          </span>
        </Link>
        <nav
          className="hidden items-center gap-6 text-sm font-bold md:flex"
          aria-label="Primary navigation"
        >
          <Link className={styles.navLink} href="/#results">
            Results
          </Link>
          <Link className={styles.navLink} href="/live-results" aria-current={liveResultsPage ? "page" : undefined}>
            Live results
          </Link>
          <Link
            className={styles.navLink}
            href="/chart"
            aria-current={chartPage ? "page" : undefined}
          >
            Charts
          </Link>
          <Link className={styles.navLink} href="/#schedule">
            Schedule
          </Link>
          <Link className={styles.navLink} href="/#faq">
            FAQs
          </Link>
        </nav>
        <Link
          href={chartPage ? "/live-results" : liveResultsPage ? "/chart" : "/live-results"}
          className={`${styles.siteHeaderAction} inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-extrabold sm:px-5 py-1.5`}
        >
          <ChartIcon className="h-4 w-4" />
          {liveResultsPage ? "View chart" : "Live results"}
        </Link>
      </div>
    </header>
  );
}
