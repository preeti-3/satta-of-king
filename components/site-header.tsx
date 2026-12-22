"use client";

import styles from "./site-header.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartIcon, CrownIcon } from "./icons";

export default function SiteHeader() {
  const pathname = usePathname();
  const chartPage = pathname === "/chart" || pathname.startsWith("/chart/");
  const liveResultsPage = pathname === "/live-results";
  return (
    <header
      className={`${styles.siteHeader} sticky top-0 z-40 pt-[env(safe-area-inset-top)] text-white`}
    >
      <div className={`page-shell ${styles.headerContent}`}>
        <Link href="/" className={styles.brand} aria-label="Satta of King home">
          <span className={styles.brandMark}>
            <CrownIcon className="h-5 w-5" />
          </span>
          <span className={styles.brandName}>
            SATTA OF KING
          </span>
        </Link>
        <nav
          className={styles.navigation}
          aria-label="Primary navigation"
        >
          <Link
            className={`${styles.navLink} ${styles.liveLink}`}
            href="/live-results"
            aria-current={liveResultsPage ? "page" : undefined}
          >
            <span className={styles.liveDot} aria-hidden="true" />
            Live results
          </Link>
          <Link
            className={`${styles.navLink} ${styles.chartLink}`}
            href="/chart"
            aria-current={chartPage ? "page" : undefined}
          >
            <ChartIcon className="h-4 w-4" />
            Charts
          </Link>
        </nav>
      </div>
    </header>
  );
}
