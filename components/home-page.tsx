"use client";
import styles from "./home-page.module.css";

import { hindiGameName } from "@/lib/game-labels";
import {
  getMainChartColumns,
  getRemainingChartColumns,
} from "@/lib/monthly-chart";
import type { HomePageData } from "@/lib/types";
import { useEffect, useState } from "react";
import { ChevronIcon } from "./icons";
import InformationSections from "./information-sections";
import KhaiwalChart from "./khaiwal-chart";
import LiveResultCards from "./live-result-cards";
import SiteHeader from "./site-header";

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
const MIN_CHART_YEAR = 2014;

export default function HomePage({
  data: initialData,
}: {
  data: HomePageData;
}) {
  const [data, setData] = useState(initialData);
  useEffect(() => {
    setData(initialData);
  }, [initialData]);
  useEffect(() => {
    const onRefresh = (event: Event) =>
      setData((event as CustomEvent<HomePageData>).detail);
    window.addEventListener("results-refreshed", onRefresh);
    return () => window.removeEventListener("results-refreshed", onRefresh);
  }, []);
  const [chartMonth, setChartMonth] = useState(
    Number(data.chartMonthKey.slice(5, 7)) - 1,
  );
  const [chartYear, setChartYear] = useState(
    Number(data.chartMonthKey.slice(0, 4)),
  );
  const [monthInput, setMonthInput] = useState(chartMonth);
  const [yearInput, setYearInput] = useState(chartYear);
  const [chartRows, setChartRows] = useState(data.chartRows);
  const [chartHeaders, setChartHeaders] = useState(data.chartHeaders);
  const [chartUnavailable, setChartUnavailable] = useState(data.unavailableMarkets ?? []);
  const [chartError, setChartError] = useState("");
  const [chartLoading, setChartLoading] = useState(false);
  const selectedMonthKey = `${chartYear}-${String(chartMonth + 1).padStart(2, "0")}`;
  const maxYear = Number(data.chartMonthKey.slice(0, 4));
  const maxMonth = Number(data.chartMonthKey.slice(5, 7)) - 1;

  useEffect(() => {
    if (selectedMonthKey === data.chartMonthKey) {
      setChartRows(data.chartRows);
      setChartHeaders(data.chartHeaders);
      setChartUnavailable(data.unavailableMarkets ?? []);
      setChartError("");
      setChartLoading(false);
      return;
    }
    let active = true;
    setChartLoading(true);
    fetch(`/api/results/month?month=${selectedMonthKey}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Unable to load chart");
        return body as { rows: HomePageData["chartRows"]; headers: string[]; unavailableMarkets: string[] };
      })
      .then((body) => {
        if (active) {
          setChartRows(body.rows);
          setChartHeaders(body.headers);
          setChartUnavailable(body.unavailableMarkets);
          setChartError("");
        }
      })
      .catch((error) => {
        if (active) {
          setChartRows([]);
          setChartError(
            error instanceof Error ? error.message : "Unable to load chart",
          );
        }
      })
      .finally(() => {
        if (active) setChartLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedMonthKey, data.chartMonthKey, data.chartRows, data.chartHeaders, data.unavailableMarkets]);
  const featuredGames = data.games.filter((game) => game.featured).slice(0, 6);
  const mainDailyGames = data.games;
  const chartColumns = getMainChartColumns(chartHeaders);
  const remainingChartColumns = getRemainingChartColumns(chartHeaders);
  useEffect(() => {
    setMonthInput(chartMonth);
    setYearInput(chartYear);
  }, [chartMonth, chartYear]);
  const canGoPrevious = chartYear > MIN_CHART_YEAR || chartMonth > 0;
  const canGoNext =
    chartYear < maxYear || (chartYear === maxYear && chartMonth < maxMonth);
  const moveChartMonth = (offset: number) => {
    const target = new Date(chartYear, chartMonth + offset, 1);
    setChartMonth(target.getMonth());
    setChartYear(target.getFullYear());
  };

  return (
    <main className="min-h-screen bg-paper pb-[calc(84px+env(safe-area-inset-bottom))] text-ink md:pb-0">
      <a
        href="#main-content"
        className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-white px-4 py-3 text-sm font-extrabold text-brand-700 shadow-lg transition focus:translate-y-0"
      >
        Skip to results
      </a>

      <SiteHeader />

      <section
        className="overflow-hidden border-b border-amber-300 bg-amber-100 text-amber-950"
        aria-label="Latest result updates"
      >
        <div
          className={`${styles.marqueeTrack} flex w-max items-center py-2.5 motion-reduce:transform-none`}
        >
          {[...featuredGames, ...featuredGames].map((game, index) => (
            <span
              key={`${game.name}-${index}`}
              className="flex shrink-0 items-center gap-2 px-5 text-xs font-extrabold sm:text-sm"
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-brand-700"
                aria-hidden="true"
              />
              <span lang="hi">{hindiGameName(game.name)}</span>{" "}
              <strong className="font-display text-brand-700">
                {game.today ?? "--"}
              </strong>
            </span>
          ))}
        </div>
      </section>

      <section
        id="main-content"
        tabIndex={-1}
        className="bg-gradient-to-br from-sky-50 via-white to-violet-50 outline-none"
      >
        <div className="page-shell py-3 text-center sm:py-8">
          <h1 className="mx-auto max-w-5xl text-balance font-display text-[24px] font-bold leading-[1.16] tracking-[-0.045em] text-brand-950 sm:text-4xl lg:text-[46px]">
            {data.hero.title}
          </h1>
          <p className="mx-auto mt-1 sm:mt-3 max-w-4xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            {data.hero.description}
          </p>
          <h2 className="sm:mt-5 mt-3 text-base font-bold text-brand-950 sm:text-xl">
            SUPER FAST SATTA KING — LIVE RESULT
          </h2>
          <p
            lang="hi"
            className="sm:mt-2 mt-1 text-sm font-semibold text-slate-600 sm:text-base"
          >
            दिल्ली सत्ता | दिल्ली सट्टा दिसावर | दिल्ली सट्टा किंग
          </p>
          <LiveResultCards data={data} />
        </div>
      </section>

      <section id="results" className="page-shell pb-8 sm:pb-12">
        <div className="overflow-hidden border border-slate-400 bg-white shadow-sm">
          <div className="border border-blue-800 bg-blue-700 px-2 py-3 text-center text-white sm:px-5 sm:py-4">
            <h2 className="font-display text-base font-bold sm:text-xl">
              SATTA KING RESULT CHARTS YESTERDAY / TODAY
            </h2>
            <p className="mt-1 text-sm text-orange-100 sm:text-xs">
              Yahan aap <strong>sabhi markets ka time</strong>,{" "}
              <strong>kal ka satta result</strong> aur{" "}
              <strong>aaj ka Satta result</strong> ek hi jagah check kar sakte
              hain. Purane <strong>record chart</strong> bhi dekh sakte hain.
            </p>
          </div>
          <DailyGameList games={mainDailyGames} label="Main game results" />
        </div>
      </section>

      <KhaiwalChart contact={data.contact} schedule={data.khaiwalSchedule} />

      <section id="monthly-chart" className="bg-paper py-8 text-ink sm:py-12">
        <div className="page-shell">
          <div className={styles.monthlyChartPanel}>
            {chartUnavailable.length > 0 && <p role="status" className="bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-950">Results temporarily unavailable for: {chartUnavailable.join(", ")}.</p>}
            <div className={styles.monthlyChartHeading}>
              <h2 id="monthly-chart-title">
                Satta King Results {MONTHS[chartMonth]} {chartYear} Record —{" "}
                <span lang="hi">सट्टा किंग चार्ट रिकॉर्ड</span>
              </h2>
              <p>
                Explore the monthly <strong>Satta King chart</strong> for
                popular markets, including{" "}
                <strong>
                  Sadar Bazar, Gwalior, Delhi Bazar, Delhi Matka, Shri Ganesh,
                  Agra, Faridabad, Alwar, Ghaziabad, Dwarka and Gali
                </strong>
                . Check monthly result records and previous chart details in one
                place.
              </p>
            </div>

            {chartError && (
              <p
                role="alert"
                className="p-4 text-center text-sm font-semibold text-red-700"
              >
                {chartError}
              </p>
            )}
            {chartLoading ? (
              <p
                role="status"
                className="p-10 text-center text-sm font-semibold text-slate-500"
              >
                Loading chart…
              </p>
            ) : chartColumns.length || remainingChartColumns.length ? (
              <div className="space-y-4">
                {chartColumns.length > 0 && (
                  <MonthlyChartTable columns={chartColumns} rows={chartRows} />
                )}
                {remainingChartColumns.length > 0 && (
                  <div>
                    <MonthlyChartTable
                      columns={remainingChartColumns}
                      rows={chartRows}
                      scrollable
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="px-4 py-10 text-center text-sm font-semibold text-slate-500">
                No game records available for this month.
              </div>
            )}
          </div>
          <div className={styles.chartMonthNavigation}>
            <button
              type="button"
              disabled={!canGoPrevious}
              onClick={() => moveChartMonth(-1)}
              className={styles.chartActionButton}
            >
              <ChevronIcon className="h-4 w-4 rotate-90" />
              {MONTHS[(chartMonth + 11) % 12]}{" "}
              {chartMonth === 0 ? chartYear - 1 : chartYear}
            </button>
            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => moveChartMonth(1)}
              className={styles.chartActionButton}
            >
              {MONTHS[(chartMonth + 1) % 12]}{" "}
              {chartMonth === 11 ? chartYear + 1 : chartYear}
              <ChevronIcon className="h-4 w-4 -rotate-90" />
            </button>
          </div>
          <button
            type="button"
            className={`${styles.chartActionButton} mt-3 w-full`}
            onClick={() => {
              setChartMonth(maxMonth);
              setChartYear(maxYear);
            }}
          >
            View the latest chart for {MONTHS[maxMonth]} {maxYear}
          </button>
          <form
            className={styles.chartMonthPicker}
            onSubmit={(event) => {
              event.preventDefault();
              setChartMonth(
                yearInput === maxYear
                  ? Math.min(monthInput, maxMonth)
                  : monthInput,
              );
              setChartYear(yearInput);
            }}
          >
            <p className="col-span-full text-center font-extrabold">
              Select a month and year (Current: {MONTHS[chartMonth]} {chartYear}
              ).
            </p>
            <label>
              <span className="sr-only">Month</span>
              <select
                value={monthInput}
                onChange={(event) => setMonthInput(Number(event.target.value))}
              >
                {MONTHS.map((month, index) => (
                  <option
                    key={month}
                    value={index}
                    disabled={yearInput === maxYear && index > maxMonth}
                  >
                    {month}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Year</span>
              <select
                value={yearInput}
                onChange={(event) => {
                  const year = Number(event.target.value);
                  setYearInput(year);
                  if (year === maxYear && monthInput > maxMonth)
                    setMonthInput(maxMonth);
                }}
              >
                {Array.from(
                  { length: maxYear - MIN_CHART_YEAR + 1 },
                  (_, index) => MIN_CHART_YEAR + index,
                ).map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={styles.chartActionButton}>
              Go
            </button>
          </form>
        </div>
      </section>

      <InformationSections data={data} />

      <footer className="bg-slate-900 py-7 text-white">
        <div className="page-shell text-center">
          <p className="font-display text-sm font-extrabold text-white">
            SATTA OF KING
          </p>
          <p className="mx-auto mt-2 max-w-3xl text-sm leading-5 text-brand-200 sm:text-xs">
            18+ · Information and historical reference only. We do not accept
            wagers, facilitate gameplay, or guarantee future results.
          </p>
        </div>
      </footer>
    </main>
  );
}

function DailyGameList({
  games,
  label,
}: {
  games: HomePageData["games"];
  label: string;
}) {
  return (
    <section aria-label={label} className="border-t border-slate-400">
      <div
        lang="hi"
        className="grid grid-cols-[1.2fr_1fr_1fr] bg-yellow-400 text-center text-sm font-extrabold text-black"
      >
        <span className="border-r border-slate-400 px-1 py-2">
          सट्टा का नाम
        </span>
        <span className="border-r border-slate-400 px-1 py-2">कल आया था</span>
        <span className="px-1 py-2">आज का रिज़ल्ट</span>
      </div>
      <div>
        {games.map((game) => (
          <article
            key={game.name}
            className="grid min-h-[54px] grid-cols-[1.2fr_1fr_1fr] items-stretch border-b border-slate-400 bg-slate-50 text-black last:border-b-0"
          >
            <div className="flex min-w-0 flex-col items-center justify-center border-r border-slate-400 bg-gradient-to-b from-orange-600 to-orange-400 px-1 py-2 text-center text-sm font-extrabold sm:text-base">
              <h3 className="uppercase leading-5">{game.name}</h3>
              <p className="mt-0.5 text-xs font-bold leading-4 sm:text-sm">
                {game.time}
              </p>
            </div>
            <p className="flex items-center justify-center border-r border-slate-400 px-1 text-center text-xl font-extrabold tabular-nums">
              {game.yesterday}
            </p>
            <p className="flex items-center justify-center px-1 text-center text-xl font-extrabold tabular-nums">
              {game.today ?? (
                <span
                  className={styles.resultWaitBadge}
                  aria-label="Waiting for result"
                >
                  WAIT
                </span>
              )}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function MonthlyChartTable({
  columns,
  rows,
  scrollable = false,
}: {
  columns: ReturnType<typeof getMainChartColumns>;
  rows: HomePageData["chartRows"];
  scrollable?: boolean;
}) {
  return (
    <div
      className={`${styles.monthlyChartTablePanel} ${scrollable ? styles.monthlyChartTableScroll : ""}`}
      role={scrollable ? "region" : undefined}
      aria-label={
        scrollable
          ? "Monthly results table, scroll horizontally to see all games"
          : undefined
      }
      tabIndex={scrollable ? 0 : undefined}
    >
      <table
        className={styles.monthlyResultsTable}
        style={
          scrollable ? { minWidth: `${48 + columns.length * 96}px` } : undefined
        }
      >
        <caption className="sr-only">
          Monthly results for {columns.map((column) => column.name).join(", ")}
        </caption>
        <thead>
          <tr>
            <th scope="col" className={styles.chartDate}>
              <span>Date</span>
            </th>
            {columns.map((column) => (
              <th key={column.label} scope="col" title={column.name}>
                {scrollable ? (
                  <span className="block [overflow-wrap:normal]">
                    {column.name}
                  </span>
                ) : (
                  <>
                    <abbr
                      title={column.name}
                      className="no-underline lg:hidden"
                    >
                      {column.label}
                    </abbr>
                    <span className="hidden lg:inline">{column.name}</span>
                  </>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.date}>
              <th scope="row" className={styles.chartDate}>
                {Number(row.date.split("-")[0])}
              </th>
              {columns.map((column) => (
                <td key={column.label}>{row.values[column.index] ?? "--"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
