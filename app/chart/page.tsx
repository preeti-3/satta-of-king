import styles from "./chart.module.css";
import panelStyles from "@/components/content-panel.module.css";
import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import { ChartIcon, ChevronIcon, ShieldIcon } from "@/components/icons";
import { getHomePageData } from "@/lib/content";
import { getMainChartColumns } from "@/lib/monthly-chart";
import { getResultFeed } from "@/lib/results";
import { istDateKey, visibleChartDays } from "@/lib/result-dates";
import { hindiGameName } from "@/lib/game-labels";
import { yearlyChartHref } from "@/lib/yearly-chart";
import ResultsRefresh from "@/components/results-refresh";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = {
  title:
    "Satta King Record Chart – Monthly Records 2014 Onwards | Satta Of King",
  description:
    "Browse available Satta King monthly records by market, month and year. Check date-wise old charts for Disawar, Gali, Faridabad, Ghaziabad and other markets.",
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const MIN_YEAR = 2014;
type Params = { year?: string; month?: string; market?: string };

function chartLink(year: number, month: number, market: string) {
  return `/chart?${new URLSearchParams({ year: String(year), month: String(month), market })}#record-chart`;
}

export default async function ChartPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const today = istDateKey();
  const currentYear = Number(today.slice(0, 4));
  const currentMonth = Number(today.slice(5, 7));
  const requestedYear = Number(params.year ?? currentYear);
  const year =
    Number.isInteger(requestedYear) &&
    requestedYear >= MIN_YEAR &&
    requestedYear <= currentYear
      ? requestedYear
      : currentYear;
  const requestedMonth = Number(params.month ?? currentMonth);
  const month =
    Number.isInteger(requestedMonth) &&
    requestedMonth >= 1 &&
    requestedMonth <= 12
      ? Math.min(requestedMonth, year === currentYear ? currentMonth : 12)
      : currentMonth;
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const data = await getHomePageData();
  const market =
    params.market === "all" ||
    data.markets.some((game) => game.key === params.market)
      ? params.market!
      : "main";
  let rows = data.chartRows;
  let unavailable = Boolean(data.resultsUnavailable);
  let unavailableMarkets = data.unavailableMarkets ?? [];
  if (monthKey !== data.chartMonthKey) {
    rows = [];
      try {
        const feed = await getResultFeed(
          `${monthKey}-01`,
          `${monthKey}-31`,
        );
        const values = new Map(
          feed.records.map((record) => [
            `${record.game}|${record.date}`,
            record.resultNumber,
          ]),
        );
        rows = Array.from(
          { length: visibleChartDays(monthKey) },
          (_, index) => {
            const day = String(index + 1).padStart(2, "0");
            return {
              date: `${day}-${String(month).padStart(2, "0")}`,
              values: data.markets.map(
                (game) =>
                  values.get(`${game.key}|${monthKey}-${day}`) ??
                  "--",
              ),
            };
          },
        );
        unavailable = feed.unavailableMarkets.length === feed.games.length;
        unavailableMarkets = feed.unavailableMarkets;
      } catch {
        unavailable = true;
      }
  }
  const allColumns = data.chartHeaders.map((name, index) => ({
    name,
    index,
    label: name,
  }));
  const columns =
    market === "main"
      ? getMainChartColumns(data.chartHeaders)
      : market === "all"
        ? allColumns
        : allColumns.filter((column) => data.markets[column.index]?.key === market);
  const marketName =
    market === "main"
      ? "Main markets"
      : market === "all"
        ? "All markets"
        : (columns[0]?.name ?? "Market");
  const hasRecords = rows.some((row) =>
    columns.some((column) => /^\d{2}$/.test(row.values[column.index] ?? "")),
  );
  const previous =
    month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const next =
    month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
  const years = Array.from(
    { length: currentYear - MIN_YEAR + 1 },
    (_, index) => currentYear - index,
  );

  return (
    <main className="min-h-screen bg-paper text-ink">
      <ResultsRefresh enabled={monthKey === today.slice(0, 7)} />
      <a
        href="#chart-filters"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3"
      >
        Skip to chart filters
      </a>
      <SiteHeader chartPage />
      <div className="page-shell py-7 sm:py-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-2 text-sm text-slate-600"
        >
          <Link href="/" className="font-bold underline underline-offset-4">
            Home
          </Link>
          <ChevronIcon className="h-3 w-3 -rotate-90" />
          <span>Record chart</span>
        </nav>
        <header className={styles.chartPageIntro}>
          <div className={styles.chartIntroIcon}>
            <ChartIcon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
              Satta King Record Chart
            </h1>
            <p lang="hi" className="mt-2 text-lg font-bold text-orange-900">
              सट्टा किंग चार्ट रिकॉर्ड · {MIN_YEAR} से {currentYear}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
              Check <strong>monthly result records</strong> for Disawar, Delhi
              Bazar, Shri Ganesh, Faridabad, Ghaziabad, Gali and other markets.
              Choose a month, year and market to view available date-wise
              records.
            </p>
          </div>
        </header>

        <section
          id="chart-filters"
          className={styles.chartFilterPanel}
          aria-labelledby="filter-title"
        >
          <h2 id="filter-title" className="font-display text-lg font-extrabold">
            Monthly record{" "}
            <span lang="hi" className="ml-1 font-sans">
              / महीना रिकॉर्ड
            </span>
          </h2>
          <form
            key={`${year}-${month}-${market}`}
            action="/chart#record-chart"
            method="get"
            className={styles.chartFilterForm}
          >
            <label>
              Year / साल
              <select name="year" defaultValue={year}>
                {years.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              Month / महीना
              <select name="month" defaultValue={month}>
                {MONTHS.map((name, index) => (
                  <option key={name} value={index + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Market / बाज़ार
              <select name="market" defaultValue={market}>
                <option value="main">Main markets</option>
                <option value="all">All markets</option>
                {data.markets.map((game) => (
                  <option key={game.key} value={game.key}>
                    {game.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={styles.warmButton}>
              <ChartIcon className="h-4 w-4" /> Get record chart
            </button>
          </form>
          <p className="mt-3 text-xs leading-6 text-slate-600">
            Records are available through the current month. Future month
            selections show the latest available month.
          </p>
        </section>

        <section
          id="record-chart"
          className={styles.chartRecordPanel}
          aria-labelledby="record-title"
        >
          <div className={styles.chartRecordHeading}>
            <div>
              <h2
                id="record-title"
                className="font-display text-lg font-extrabold sm:text-2xl"
              >
                {MONTHS[month - 1]} {year} Record Chart
              </h2>
              <p className="mt-1 text-sm font-semibold">
                {marketName} · <span lang="hi">दिन के हिसाब से रिकॉर्ड</span>
              </p>
            </div>
            <span className={styles.chartRecordLabel}>
              {columns.length} {columns.length === 1 ? "market" : "markets"}
            </span>
          </div>
          {unavailable ? (
            <p
              role="status"
              className="p-6 text-sm font-semibold leading-7 text-red-800"
            >
              Records are temporarily unavailable. Please try again shortly.
            </p>
          ) : (
            <>
              {unavailableMarkets.length > 0 && <p role="status" className="border-b border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">Some results are temporarily unavailable: {unavailableMarkets.join(", ")}.</p>}
              {!hasRecords && (
                <p
                  role="status"
                  className="border-b border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
                >
                  No published records were found for this selection. Choose
                  another month or market.
                </p>
              )}
              <div
                role="region"
                aria-label="Date-wise market results, scroll horizontally for more markets"
                tabIndex={0}
                className={styles.chartRecordScroll}
              >
                <table className={styles.chartRecordTable}>
                  <caption className="sr-only">
                    {marketName} results for {MONTHS[month - 1]} {year}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      {columns.map((column) => (
                        <th scope="col" key={column.index}>
                          {column.name}
                          <span
                            lang="hi"
                            className="mt-1 block text-xs font-semibold"
                          >
                            {hindiGameName(column.name)}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.date}>
                        <th scope="row">
                          {row.date.split("-")[0]}{" "}
                          {MONTHS[month - 1].slice(0, 3)}
                        </th>
                        {columns.map((column) => (
                          <td key={column.index}>
                            {row.values[column.index] ?? "--"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
        <nav
          aria-label="Chart month navigation"
          className={styles.chartPageMonthNav}
        >
          {previous.year >= MIN_YEAR ? (
            <Link
              className={styles.warmOutlineButton}
              href={chartLink(previous.year, previous.month, market)}
            >
              <ChevronIcon className="h-4 w-4 rotate-90" />
              {MONTHS[previous.month - 1]} {previous.year}
            </Link>
          ) : (
            <span />
          )}
          <Link
            className={styles.warmOutlineButton}
            href={chartLink(currentYear, currentMonth, market)}
          >
            Latest chart
          </Link>
          {next.year < currentYear ||
          (next.year === currentYear && next.month <= currentMonth) ? (
            <Link
              className={styles.warmOutlineButton}
              href={chartLink(next.year, next.month, market)}
            >
              {MONTHS[next.month - 1]} {next.year}
              <ChevronIcon className="h-4 w-4 -rotate-90" />
            </Link>
          ) : (
            <span />
          )}
        </nav>

        <section
          className={`${panelStyles.panel} mt-8`}
          aria-labelledby="guide-title"
        >
          <div className={panelStyles.heading}>
            <ChartIcon />
            <h2 id="guide-title">How to read the record chart</h2>
          </div>
          <div className={panelStyles.copy}>
            <p>
              ऊपर से <strong>year, month और market</strong> चुनें, फिर{" "}
              <strong>Get record chart</strong> पर क्लिक करें। हर row एक तारीख
              दिखाती है और हर column उस market का published result दिखाता है।{" "}
              <strong>--</strong> का मतलब उस दिन का record उपलब्ध नहीं है।
            </p>
            <p>
              Use previous and next month links to browse old records. You can
              select one market for a focused view or all markets to compare
              published results by date.
            </p>
          </div>
        </section>

        <section
          className={`${panelStyles.panel} mt-6`}
          aria-labelledby="archive-title"
        >
          <div className={panelStyles.heading}>
            <ChartIcon />
            <h2 id="archive-title">
              Old Record Charts · {MIN_YEAR}–{currentYear}
            </h2>
          </div>
          <p className="px-5 pt-5 text-sm leading-7 text-slate-600 sm:px-7">
            Browse each market’s full yearly chart, with January to December
            results together in one table.
          </p>
          <div className={styles.chartArchiveGrid}>
            {years.map((value) => (
              <div className={styles.chartArchiveRow} key={value}>
                <h3>{value}</h3>
                <div>
                  {["Disawar", "Faridabad", "Ghaziabad", "Gali"].map((name) => (
                    <Link
                      key={name}
                      href={yearlyChartHref(name, value)}
                    >
                      {name} {value}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
        <aside className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950">
          <ShieldIcon className="mt-1 h-5 w-5 shrink-0" />
          <p>
            <strong>Information and historical records only.</strong> Old
            results do not guarantee future outcomes.{" "}
            <Link
              href="/disclaimer"
              className="font-bold underline underline-offset-4"
            >
              Read full disclaimer
            </Link>
            .
          </p>
        </aside>
      </div>
      <footer className="bg-slate-900 py-6 text-center text-sm text-white">
        <Link href="/" className="font-display font-extrabold">
          SATTA OF KING
        </Link>
        <p className="mt-2 text-xs text-slate-300">
          Daily results, market timings and historical records.
        </p>
      </footer>
    </main>
  );
}
