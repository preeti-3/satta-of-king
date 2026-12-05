"use client";

import { useEffect, useState } from "react";
import LiveResultCards from "./live-result-cards";
import KhaiwalChart from "./khaiwal-chart";
import type { HomePageData } from "@/lib/types";
import { hindiGameName, shortGameName } from "@/lib/game-labels";
import {
  ChartIcon,
  ChevronIcon,
  ClockIcon,
  CrownIcon,
  ShieldIcon,
} from "./icons";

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
const MIN_CHART_YEAR = 2021;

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
  const [chartRows, setChartRows] = useState(data.chartRows);
  const [chartError, setChartError] = useState("");
  const [chartLoading, setChartLoading] = useState(false);
  const selectedMonthKey = `${chartYear}-${String(chartMonth + 1).padStart(2, "0")}`;
  const maxYear = Number(data.chartMonthKey.slice(0, 4));
  const maxMonth = Number(data.chartMonthKey.slice(5, 7)) - 1;

  useEffect(() => {
    if (selectedMonthKey === data.chartMonthKey) {
      setChartRows(data.chartRows);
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
        return body as { rows: HomePageData["chartRows"] };
      })
      .then((body) => {
        if (active) {
          setChartRows(body.rows);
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
  }, [selectedMonthKey, data.chartMonthKey, data.chartRows]);
  const featuredGames = data.games.filter((game) => game.featured).slice(0, 6);
  const chartIndices = data.chartHeaders.map((_, index) => index);
  const chartMidpoint = Math.ceil(chartIndices.length / 2);
  const chartGroups = [
    chartIndices.slice(0, chartMidpoint),
    chartIndices.slice(chartMidpoint),
  ].filter((indices) => indices.length > 0);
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

      <header className="sticky top-0 z-40 border-b border-brand-900 bg-brand-700 pt-[env(safe-area-inset-top)] text-white">
        <div className="page-shell flex min-h-16 items-center justify-between gap-3 py-2">
          <a
            href="#main-content"
            className="flex min-w-0 items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10 text-white shadow-sm">
              <CrownIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-[15px] font-extrabold leading-none tracking-[-0.03em] sm:text-lg">
                SATTA OF KING
              </span>
            </span>
          </a>
          <nav
            className="hidden items-center gap-6 text-sm font-bold text-white md:flex"
            aria-label="Primary navigation"
          >
            <a className="nav-link" href="#results">
              Results
            </a>
            <a className="nav-link" href="#schedule">
              Schedule
            </a>
            <a className="nav-link" href="#upcoming">
              Upcoming
            </a>
            <a className="nav-link" href="#faq">
              FAQs
            </a>
          </nav>
          <a
            href="#monthly-chart"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-white px-3.5 text-sm font-extrabold text-brand-700 transition hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 sm:px-5"
          >
            <ChartIcon className="h-4 w-4" /> View chart
          </a>
        </div>
      </header>

      <section
        className="overflow-hidden border-b border-brand-200 bg-brand-50 text-brand-900"
        aria-label="Latest result updates"
      >
        <div className="marquee-track flex w-max items-center py-2.5 motion-reduce:transform-none">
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
        className="bg-white outline-none"
      >
        <div className="page-shell py-5 text-center sm:py-10">
          <nav
            className="mb-5 grid grid-cols-2 gap-3 md:hidden"
            aria-label="Quick links"
          >
            <a href="#monthly-chart" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-2 text-base font-extrabold text-white shadow-sm hover:bg-brand-800">
              <ChartIcon className="h-5 w-5" />
              Result chart
            </a>
            <a href="#upcoming" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-2 text-base font-extrabold text-white shadow-sm hover:bg-brand-800">
              <ClockIcon className="h-5 w-5" />
              Upcoming games
            </a>
          </nav>
          <h1 className="mx-auto max-w-5xl text-balance font-display text-[28px] font-extrabold leading-[1.16] tracking-[-0.045em] text-brand-950 sm:text-4xl lg:text-[46px]">
            {data.hero.title}
          </h1>
          <p className="mx-auto mt-3 max-w-4xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            {data.hero.description}
          </p>
          <LiveResultCards data={data} />
        </div>
      </section>

      <div className="page-shell py-4 sm:py-6">
        <div className="flex items-start gap-3 border-l-4 border-brand-600 bg-brand-50 px-3.5 py-3 text-xs leading-5 text-slate-700 sm:px-5 sm:text-sm sm:leading-6">
          <ShieldIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
          <p>
            <strong className="text-ink">Disclaimer:</strong> This independent
            information portal displays public result records only. It does not
            accept wagers or guarantee future outcomes.
          </p>
        </div>
        <p className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-emerald-700 sm:text-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Updated: {data.updatedAt} IST
        </p>
      </div>

      <section id="results" className="page-shell pb-8 sm:pb-12">
        <div className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-sm">
          <div className="border border-brand-700 bg-brand-700 px-3 py-3 text-center text-white sm:px-5 sm:py-4">
            <h2 className="font-display text-base font-extrabold sm:text-xl">
              Today’s fast game results
            </h2>
            <p className="mt-1 text-sm font-semibold text-brand-100 sm:text-xs">
              Yesterday and today results by scheduled time
            </p>
          </div>
          <div className="grid grid-cols-[1.45fr_.65fr_.65fr] bg-brand-50 px-3 py-3 text-sm font-extrabold text-brand-950 sm:px-5">
            <span>Game / time</span>
            <span className="text-center">Yesterday</span>
            <span className="text-center">Today</span>
          </div>
          <div>
            {data.games.map((game, index) => (
              <article
                key={game.name}
                className={`grid min-h-[104px] grid-cols-[1.45fr_.65fr_.65fr] items-center border-b border-brand-200 px-3 py-2.5 last:border-b-0 sm:px-5 ${index === 0 ? "border-l-4 border-l-brand-700 bg-brand-50" : "even:bg-brand-50/50"}`}
              >
                <div className="min-w-0 pr-2">
                  <h3 lang="hi" className="text-lg font-extrabold leading-snug">
                    {hindiGameName(game.name)}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-slate-600">
                    {game.name}
                  </p>
                  <p className="mt-1 flex items-center gap-1 font-semibold text-slate-600 text-sm">
                    <ClockIcon className="h-3 w-3 shrink-0" />
                    {game.time}
                  </p>
                </div>
                <p className="text-center font-display text-3xl font-extrabold tabular-nums text-red-600">
                  {game.yesterday}
                </p>
                <p className="text-center font-display text-3xl font-extrabold tabular-nums text-green-700">
                  {game.today ?? "XX"}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <KhaiwalChart contact={data.contact} />

      <section
        id="monthly-chart"
        className="bg-paper py-8 text-ink sm:py-12"
      >
        <div className="page-shell">
          <div className="overflow-hidden rounded-2xl border border-brand-300 bg-white shadow-card">
            <div className="border-b border-brand-200 bg-brand-50 px-4 py-6 text-center text-brand-900">
              <div className="flex items-center justify-center gap-2">
                <ChartIcon className="h-5 w-5" />
                <h2 className="font-display text-lg font-extrabold uppercase sm:text-2xl">
                  {MONTHS[chartMonth]} month chart {chartYear}
                </h2>
              </div>
              <p className="mt-1 text-base text-brand-900">
                Browse monthly records with the previous and next buttons below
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
              <p className="p-10 text-center text-sm font-semibold text-slate-500">
                Loading chart…
              </p>
            ) : chartGroups.length ? (
              <div className="grid gap-2 p-1.5 sm:p-2 lg:grid-cols-2">
                {chartGroups.map((indices) => (
                  <MonthlyChartTable
                    key={indices.join("-")}
                    headers={data.chartHeaders}
                    indices={indices}
                    rows={chartRows}
                  />
                ))}
              </div>
            ) : (
              <div className="px-4 py-10 text-center text-sm font-semibold text-slate-500">
                No game records available for this month.
              </div>
            )}

            <div className="grid grid-cols-2 border-t border-brand-200 bg-white">
              <button
                type="button"
                disabled={!canGoPrevious}
                onClick={() => moveChartMonth(-1)}
                className="flex min-h-14 items-center justify-center gap-2 border-r border-brand-200 text-xs sm:text-base font-extrabold text-brand-700 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronIcon className="h-4 w-4 rotate-90" />
                {MONTHS[(chartMonth + 11) % 12]}{" "}
                {chartMonth === 0 ? chartYear - 1 : chartYear}
              </button>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => moveChartMonth(1)}
                className="flex min-h-14 items-center justify-center gap-2 text-xs sm:text-base font-extrabold text-brand-700 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-30"
              >
                {MONTHS[(chartMonth + 1) % 12]}{" "}
                {chartMonth === 11 ? chartYear + 1 : chartYear}
                <ChevronIcon className="h-4 w-4 -rotate-90" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-brand-200 bg-paper py-8 sm:py-12">
        <div className="page-shell space-y-6">
          <article className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-sm">
            <header className="bg-brand-700 px-4 py-4 text-center text-white">
              <h2 className="font-display text-xl font-extrabold sm:text-2xl">
                {data.content.title}
              </h2>
            </header>
            <div className="space-y-3 p-4 text-sm leading-6 text-slate-600 sm:p-6 sm:text-base sm:leading-7">
              {data.content.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </article>

          <section
            className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-sm"
            aria-labelledby="reviews-title"
          >
            <header className="bg-brand-700 px-4 py-4 text-center text-white">
              <h2
                id="reviews-title"
                className="font-display text-xl font-extrabold sm:text-2xl"
              >
                What readers say
              </h2>
            </header>
            <div className="grid gap-3 p-3 md:grid-cols-3 sm:p-5">
              {data.reviews.map((review) => (
                <article
                  key={review.name}
                  className="rounded-xl border border-brand-200 bg-brand-50 p-4"
                >
                  <div
                    className="text-xs tracking-wider text-amber-500"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <span
                        key={index}
                        className={
                          index < review.rating ? "opacity-100" : "opacity-20"
                        }
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <blockquote className="mt-3 text-sm font-semibold leading-6 text-slate-600">
                    “{review.quote}”
                  </blockquote>
                  <p className="mt-3 text-xs font-extrabold text-ink">
                    {review.name}{" "}
                    <span className="font-semibold text-slate-400">
                      · {review.location}
                    </span>
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section
            id="faq"
            className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-sm"
          >
            <header className="bg-brand-700 px-4 py-4 text-center text-white">
              <h2 className="font-display text-xl font-extrabold sm:text-2xl">
                Frequently Asked Questions
              </h2>
            </header>
            <div className="grid gap-3 p-3 lg:grid-cols-2 sm:p-5">
              {data.faqs.map((faq, index) => (
                <article
                  key={faq.question}
                  className="rounded-lg border border-brand-200 bg-brand-50 p-4"
                >
                  <h3 className="text-sm font-extrabold text-brand-900">
                    {index + 1}. {faq.question}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
                    {faq.answer}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <aside
            className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-sm"
            aria-labelledby="important-disclaimer"
          >
            <header className="bg-brand-700 px-4 py-4 text-center text-white">
              <h2
                id="important-disclaimer"
                className="font-display text-xl font-extrabold sm:text-2xl"
              >
                Important Disclaimer
              </h2>
            </header>
            <p className="p-4 text-center text-sm leading-6 text-slate-600 sm:p-6 sm:text-base sm:leading-7">
              This website is an independent informational portal. It does not
              run games, accept bets, provide guaranteed numbers, or claim
              affiliation with any market or organization. Visitors are
              responsible for following the laws that apply in their location.
            </p>
          </aside>
        </div>
      </section>

      <footer className="bg-brand-900 py-7 text-white">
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
      <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-brand-200 bg-white px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] shadow-lg md:hidden" aria-label="Mobile navigation">
        <a href="#main-content" className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-sm font-extrabold text-brand-700 hover:bg-brand-50 focus-visible:bg-brand-50">
          <CrownIcon className="h-6 w-6" />
          <span>Home</span>
        </a>
        <a href="#results" className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-sm font-extrabold text-brand-700 hover:bg-brand-50 focus-visible:bg-brand-50">
          <ChartIcon className="h-6 w-6" />
          <span>Results</span>
        </a>
        <a href="#upcoming" className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-sm font-extrabold text-brand-700 hover:bg-brand-50 focus-visible:bg-brand-50">
          <ClockIcon className="h-6 w-6" />
          <span>Upcoming</span>
        </a>
        <a href="#monthly-chart" className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-sm font-extrabold text-brand-700 hover:bg-brand-50 focus-visible:bg-brand-50">
          <ChartIcon className="h-6 w-6" />
          <span>Chart</span>
        </a>
      </nav>
    </main>
  );
}

function MonthlyChartTable({
  headers,
  indices,
  rows,
}: {
  headers: string[];
  indices: number[];
  rows: HomePageData["chartRows"];
}) {
  return (
    <div className="min-w-0 rounded-lg border border-brand-200">
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">
          Monthly results for{" "}
          {indices.map((index) => headers[index]).join(", ")}
        </caption>
        <thead>
          <tr className="bg-brand-500 text-sm font-extrabold uppercase text-white">
            <th
              scope="col"
              className="w-[12%] border-r border-brand-300 px-0.5 py-3"
            >
              <span>Date</span>
            </th>
            {indices.map((index) => (
              <th
                key={headers[index]}
                scope="col"
                className="break-words border-r border-brand-300 px-0.5 py-3 leading-5 last:border-r-0 sm:px-1"
                title={headers[index]}
                aria-label={headers[index]}
              >
                <span
                  className="block text-sm leading-5 sm:hidden"
                >
                  <abbr title={headers[index]} className="no-underline">{shortGameName(headers[index])}</abbr>
                </span>
                <span className="hidden sm:block">
                  {headers[index]}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={`${indices.join("-")}-${row.date}`}
              className={rowIndex % 2 ? "bg-brand-50/50" : "bg-white"}
            >
              <th
                scope="row"
                className="border-r border-t border-brand-200 px-1 py-3 text-center text-base font-extrabold tabular-nums bg-brand-500 text-white"
              >
                {Number(row.date.split("-")[0])}
              </th>
              {indices.map((index) => (
                <td
                  key={`${row.date}-${index}`}
                  className="border-r border-t border-brand-200 px-0.5 py-3 text-center font-display text-base font-extrabold tabular-nums text-slate-800 last:border-r-0"
                >
                  {row.values[index] ?? "--"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
