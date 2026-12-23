import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { MAIN_GAME_PAGES, parseMainGamePage } from "@/lib/main-game-pages";
import { getResultRecords, type ResultRecord } from "@/lib/results";
import { istDateKey, visibleChartDays } from "@/lib/result-dates";
import { CHART_MONTHS, FIRST_CHART_YEAR, yearlyChartHref } from "@/lib/yearly-chart";
import styles from "../../../chart/chart.module.css";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ game: string; code: string }>;
  searchParams: Promise<{ year?: string; month?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game: slug, code } = await params;
  const game = parseMainGamePage(slug, code);
  if (!game) notFound();
  const title = `${game.name} Satta Result Chart | Satta Of King`;
  const description = `Check ${game.name} results, ${game.time} IST market timing, monthly result charts and yearly records from ${FIRST_CHART_YEAR}.`;
  return { title, description, alternates: { canonical: game.href }, openGraph: { title, description, url: game.href } };
}

export default async function MainGameChartPage({ params, searchParams }: Props) {
  const { game: slug, code } = await params;
  const game = parseMainGamePage(slug, code);
  if (!game) notFound();
  const query = await searchParams;
  if (slug !== game.slug) {
    const preserved = new URLSearchParams();
    if (query.year) preserved.set("year", query.year);
    if (query.month) preserved.set("month", query.month);
    permanentRedirect(`${game.href}${preserved.size ? `?${preserved}` : ""}`);
  }
  const today = istDateKey();
  const currentYear = Number(today.slice(0, 4));
  const currentMonth = Number(today.slice(5, 7));
  const requestedYear = Number(query.year ?? currentYear);
  const year = Number.isInteger(requestedYear) && requestedYear >= FIRST_CHART_YEAR && requestedYear <= currentYear ? requestedYear : currentYear;
  const requestedMonth = Number(query.month ?? currentMonth);
  const month = Number.isInteger(requestedMonth) && requestedMonth >= 1 && requestedMonth <= 12 ? Math.min(requestedMonth, year === currentYear ? currentMonth : 12) : currentMonth;
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const years = Array.from({ length: currentYear - FIRST_CHART_YEAR + 1 }, (_, index) => currentYear - index);
  let records: ResultRecord[] = [];
  let unavailable = false;
  try {
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    records = await getResultRecords(`${monthKey}-01`, monthKey === today.slice(0, 7) ? today : `${monthKey}-${lastDay}`, game.key);
  } catch {
    unavailable = true;
  }
  const values = new Map(records.map(record => [record.date, record.resultNumber]));
  const chartLink = (targetYear: number, targetMonth: number) => `${game.href}?year=${targetYear}&month=${targetMonth}#record-chart`;
  const previous = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const next = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };

  return <main className="bg-paper text-ink">
    <div className="page-shell py-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-3 text-sm font-bold text-slate-600">
        <Link href="/" className="underline underline-offset-4">Home</Link>
        <Link href="/chart" className="underline underline-offset-4">Record charts</Link>
        <span aria-current="page">{game.name}</span>
      </nav>
      <header className="border border-orange-300 bg-gradient-to-b from-orange-600 to-orange-400 p-5 text-center text-black">
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{game.name} Satta Result Chart</h1>
        <p className="mt-2 font-bold">Result time: {game.time} IST</p>
      </header>
      <p className="my-5 text-sm leading-7 text-slate-600">View published {game.name} results by date. Select a month and year below, or open a yearly chart to see January through December together. Missing results appear as <strong>--</strong>.</p>

      <section className={styles.chartFilterPanel} aria-labelledby="filter-title">
        <h2 id="filter-title" className="text-lg font-extrabold">Select {game.name} record chart</h2>
        <form action={`${game.href}#record-chart`} method="get" className={styles.chartFilterForm}>
          <label>Year<select name="year" defaultValue={year}>{years.map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Month<select name="month" defaultValue={month}>{CHART_MONTHS.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}</select></label>
          <button type="submit" className={styles.warmButton}>Get record chart</button>
        </form>
      </section>

      <section id="record-chart" className={styles.chartRecordPanel} aria-labelledby="record-title">
        <div className={styles.chartRecordHeading}><h2 id="record-title" className="text-lg font-extrabold">{game.name} Chart — {CHART_MONTHS[month - 1]} {year}</h2></div>
        {unavailable ? <p role="status" className="p-5 text-sm text-red-800">Records are temporarily unavailable. Please try again shortly.</p> : <>
          {!values.size && <p role="status" className="border-b border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">No published {game.name} records were found for this month.</p>}
          <table className={styles.chartRecordTable}>
            <caption className="sr-only">{game.name} date-wise results for {CHART_MONTHS[month - 1]} {year}</caption>
            <thead><tr><th scope="col">Date</th><th scope="col">{game.name} result</th></tr></thead>
            <tbody>{Array.from({ length: visibleChartDays(monthKey) }, (_, index) => {
              const day = String(index + 1).padStart(2, "0");
              return <tr key={day}><th scope="row">{day} {CHART_MONTHS[month - 1].slice(0, 3)}</th><td>{values.get(`${monthKey}-${day}`) ?? "--"}</td></tr>;
            })}</tbody>
          </table>
        </>}
      </section>
      <nav aria-label="Chart month navigation" className={styles.chartPageMonthNav}>
        {previous.year >= FIRST_CHART_YEAR ? <Link href={chartLink(previous.year, previous.month)} className={styles.warmOutlineButton}>{CHART_MONTHS[previous.month - 1]} {previous.year}</Link> : <span />}
        <Link href={game.href} className={styles.warmOutlineButton}>Latest chart</Link>
        {next.year < currentYear || (next.year === currentYear && next.month <= currentMonth) ? <Link href={chartLink(next.year, next.month)} className={styles.warmOutlineButton}>{CHART_MONTHS[next.month - 1]} {next.year}</Link> : <span />}
      </nav>

      <section className="mt-6" aria-labelledby="yearly-title">
        <h2 id="yearly-title" className="mb-3 text-lg font-extrabold">{game.name} yearly record charts</h2>
        <nav aria-label={`${game.name} yearly charts`} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{years.map(value => <Link key={value} href={yearlyChartHref(game.name, value)} className={styles.warmOutlineButton}>{game.name} {value}</Link>)}</nav>
      </section>
      <section className="mt-6" aria-labelledby="main-games-title">
        <h2 id="main-games-title" className="mb-3 text-lg font-extrabold">All main game charts</h2>
        <nav aria-label="Main game charts" className="grid border border-orange-300 sm:grid-cols-2 lg:grid-cols-3">{MAIN_GAME_PAGES.map(other => <Link key={other.key} href={other.href} aria-current={game.key === other.key ? "page" : undefined} className="flex min-h-[60px] flex-col items-center justify-center border border-orange-200 bg-gradient-to-b from-orange-600 to-orange-400 px-2 py-2 text-center font-bold text-black hover:from-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-800"><span className="uppercase">{other.name}</span><span className="text-sm">{other.time}</span></Link>)}</nav>
      </section>
    </div>
  </main>;
}
