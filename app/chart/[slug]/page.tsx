import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import { ChevronIcon, ShieldIcon } from "@/components/icons";
import { getResultCatalog, getResultRecords, type ResultRecord } from "@/lib/results";
import { istDateKey } from "@/lib/result-dates";
import { hindiGameName } from "@/lib/game-labels";
import { cache } from "react";
import { buildYearlyChartRows, CHART_MONTHS, FIRST_CHART_YEAR, parseYearlyChartSlug, yearlyChartHref } from "@/lib/yearly-chart";
import styles from "../chart.module.css";
import yearlyStyles from "./yearly-chart.module.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;
type Props = { params: Promise<{ slug: string }> };
const getMarkets = cache(getResultCatalog);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const chart = parseYearlyChartSlug((await params).slug, istDateKey(), await getMarkets());
  if (!chart) notFound();
  return {
    title: `${chart.game.name} Satta King Chart ${chart.year} – Yearly Record | Satta Of King`,
    description: `View available ${chart.game.name} results for ${chart.year} in a date-wise January to December yearly chart. Browse previous years and monthly records.`,
    alternates: { canonical: chart.href },
  };
}

export default async function YearlyChartPage({ params }: Props) {
  const { slug } = await params;
  const today = istDateKey();
  const markets = await getMarkets();
  const chart = parseYearlyChartSlug(slug, today, markets);
  if (!chart) notFound();
  const { game, year, href } = chart;
  if (href !== `/chart/${slug}`) permanentRedirect(href);
  const currentYear = Number(today.slice(0, 4));
  let records: ResultRecord[] = [];
  let unavailable = false;
  try {
    records = await getResultRecords(`${year}-01-01`, year === currentYear ? today : `${year}-12-31`, game.key);
  } catch {
    unavailable = true;
  }
  const rows = buildYearlyChartRows(year, records, today);
  const publishedCount = rows.reduce((sum, row) => sum + row.months.filter(cell => cell.value !== null).length, 0);

  return <main className="min-h-screen bg-paper text-ink">
    <a href="#yearly-chart" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-white focus:p-3">Skip to yearly chart</a>
    <SiteHeader chartPage />
    <div className="page-shell py-5 sm:py-7">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <Link href="/" className="font-bold underline underline-offset-4">Home</Link><ChevronIcon className="h-3 w-3 -rotate-90" />
        <Link href="/chart" className="font-bold underline underline-offset-4">Record charts</Link><ChevronIcon className="h-3 w-3 -rotate-90" /><span>{game.name} {year}</span>
      </nav>
      <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{game.name} Satta King Chart {year}</h1>
      <p lang="hi" className="mt-1 font-bold text-orange-900">{hindiGameName(game.name)} सालाना चार्ट रिकॉर्ड {year}</p>
      <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">Check available <strong>{game.name} results for {year}</strong>, arranged by day and month from January to December. Swipe the chart to view every month.</p>

      <nav aria-label="Year navigation" className={`${styles.chartPageMonthNav} mb-4`}>
        {year > FIRST_CHART_YEAR ? <Link href={yearlyChartHref(game.name, year - 1)} className={styles.warmOutlineButton}><ChevronIcon className="h-4 w-4 rotate-90" />{year - 1} Chart</Link> : <span />}
        <Link href={`/chart?year=${year}&market=${game.key}`} className={styles.warmOutlineButton}>Monthly records</Link>
        {year < currentYear ? <Link href={yearlyChartHref(game.name, year + 1)} className={styles.warmOutlineButton}>{year + 1} Chart<ChevronIcon className="h-4 w-4 -rotate-90" /></Link> : <span />}
      </nav>

      <section id="yearly-chart" className={styles.chartRecordPanel} aria-labelledby="yearly-chart-title">
        <div className={styles.chartRecordHeading}><div><h2 id="yearly-chart-title" className="font-display text-lg font-extrabold sm:text-xl">{game.name} Yearly Record · {year}</h2><p className="mt-1 text-sm font-semibold">January – December</p></div>{!unavailable && <span className={styles.chartRecordLabel}>{publishedCount} published records</span>}</div>
        {unavailable ? <p role="status" className="p-5 text-sm font-semibold leading-6 text-red-800">Yearly records are temporarily unavailable. Please try again shortly.</p> : <>
          {!publishedCount && <p role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">No published {game.name} records were found for {year}. You can browse another year.</p>}
          <p className="border-b border-orange-100 bg-orange-50 px-4 py-2 text-xs leading-6 text-orange-950"><strong>--</strong> No published result · <strong>—</strong> Date does not exist · Future dates are marked “Upcoming”.</p>
          <div role="region" aria-label={`${game.name} ${year} yearly results; scroll horizontally for all twelve months`} tabIndex={0} className={styles.chartRecordScroll}>
            <table className={`${styles.chartRecordTable} ${yearlyStyles.yearTable}`}>
              <caption className="sr-only">{game.name} {year}: days 1 to 31 and months January to December</caption>
              <thead><tr><th scope="col">Day</th>{CHART_MONTHS.map(month => <th scope="col" key={month}><abbr title={month} className="no-underline">{month.slice(0, 3)}</abbr></th>)}</tr></thead>
              <tbody>{rows.map(row => <tr key={row.day}><th scope="row">{String(row.day).padStart(2, "0")}</th>{row.months.map((cell, index) => <td key={index} className={cell.date === null ? yearlyStyles.invalidDate : cell.future ? yearlyStyles.futureDate : undefined} aria-label={cell.date === null ? `${CHART_MONTHS[index]} ${row.day}: date does not exist` : `${cell.date}: ${cell.future ? "Upcoming" : cell.value ?? "No published result"}`}>{cell.date === null ? "—" : cell.future ? <span className="text-[10px] font-semibold">Upcoming</span> : cell.value ?? "--"}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </>}
      </section>

      <section className="mt-5 rounded-xl border border-orange-200 bg-white p-4" aria-labelledby="other-yearly-markets">
        <h2 id="other-yearly-markets" className="font-display text-base font-extrabold text-orange-900">Other market charts for {year}</h2>
        <nav aria-label="Other yearly market charts" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{markets.filter(other => other.key !== game.key).map(other => <Link key={other.key} href={yearlyChartHref(other.name, year)} className={styles.warmOutlineButton}>{other.name} {year}</Link>)}</nav>
      </section>
      <aside className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-950"><ShieldIcon className="mt-1 h-4 w-4 shrink-0" /><p><strong>Information and historical records only.</strong> Old results do not guarantee future outcomes. <Link href="/disclaimer" className="font-bold underline">Read disclaimer</Link>.</p></aside>
    </div>
  </main>;
}
