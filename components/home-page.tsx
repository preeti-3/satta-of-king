"use client";

import { useEffect, useState } from "react";
import type { HomePageData } from "@/lib/types";
import {
  ChartIcon,
  ChevronIcon,
  ClockIcon,
  CrownIcon,
  SearchIcon,
  ShieldIcon,
} from "./icons";

const MOBILE_CHART_GROUP_SIZE = 4;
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

export default function HomePage({ data }: { data: HomePageData }) {
  const [chartMonth, setChartMonth] = useState(
    Number(data.chartMonthKey.slice(5, 7)) - 1,
  );
  const [chartYear, setChartYear] = useState(
    Number(data.chartMonthKey.slice(0, 4)),
  );
  const [chartSearch, setChartSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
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
  const visibleChartIndices = data.chartHeaders
    .map((header, index) => ({ header, index }))
    .filter(({ header }) =>
      header.toLowerCase().includes(appliedSearch.toLowerCase()),
    )
    .map(({ index }) => index);
  const chartGroups = Array.from(
    { length: Math.ceil(visibleChartIndices.length / MOBILE_CHART_GROUP_SIZE) },
    (_, index) =>
      visibleChartIndices.slice(
        index * MOBILE_CHART_GROUP_SIZE,
        (index + 1) * MOBILE_CHART_GROUP_SIZE,
      ),
  );
  const canGoPrevious = chartYear > MIN_CHART_YEAR || chartMonth > 0;
  const canGoNext =
    chartYear < maxYear || (chartYear === maxYear && chartMonth < maxMonth);
  const moveChartMonth = (offset: number) => {
    const target = new Date(chartYear, chartMonth + offset, 1);
    setChartMonth(target.getMonth());
    setChartYear(target.getFullYear());
  };

  return (
    <main className="min-h-screen bg-paper text-ink">
      <a
        href="#main-content"
        className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-white px-4 py-3 text-sm font-extrabold text-brand-700 shadow-lg transition focus:translate-y-0"
      >
        Skip to results
      </a>

      <header className="border-b border-slate-300 bg-white">
        <div className="page-shell flex min-h-16 items-center justify-between gap-3 py-2">
          <a
            href="#main-content"
            className="flex min-w-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-700 text-white shadow-sm">
              <CrownIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-[15px] font-extrabold leading-none tracking-[-0.03em] sm:text-lg">
                SATTA OF KING
              </span>
              <span className="mt-1 block text-[9px] font-extrabold uppercase tracking-[0.15em] text-brand-600">
                Results &amp; charts
              </span>
            </span>
          </a>
          <nav
            className="hidden items-center gap-6 text-sm font-bold text-slate-600 md:flex"
            aria-label="Primary navigation"
          >
            <a className="nav-link" href="#results">
              Results
            </a>
            <a className="nav-link" href="#schedule">
              Schedule
            </a>
            <a className="nav-link" href="#faq">
              FAQs
            </a>
          </nav>
          <a
            href="#monthly-chart"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-brand-700 px-3.5 text-xs font-extrabold text-white transition hover:bg-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:px-5 sm:text-sm"
          >
            <ChartIcon className="h-4 w-4" /> View chart
          </a>
        </div>
      </header>

      <section
        className="overflow-hidden bg-brand-950 text-white"
        aria-label="Latest result updates"
      >
        <div className="marquee-track flex w-max items-center py-2.5 motion-reduce:transform-none">
          {[...featuredGames, ...featuredGames].map((game, index) => (
            <span
              key={`${game.name}-${index}`}
              className="flex shrink-0 items-center gap-2 px-5 text-xs font-extrabold sm:text-sm"
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-highlight"
                aria-hidden="true"
              />
              {game.name}{" "}
              <strong className="font-display text-highlight">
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
        <div className="page-shell py-7 text-center sm:py-10">
          <h1 className="mx-auto max-w-5xl text-balance font-display text-[28px] font-extrabold leading-[1.16] tracking-[-0.045em] text-brand-950 sm:text-4xl lg:text-[46px]">
            {data.hero.title}
          </h1>
          <p className="mx-auto mt-3 max-w-4xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            {data.hero.description}
          </p>
          <p className="mt-3 text-sm font-extrabold italic text-brand-700 sm:text-base">
            The current Satta of King results.
          </p>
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
        <div className="overflow-hidden border border-slate-300 bg-white shadow-sm">
          <div className="border border-brand-700 bg-brand-500 px-3 py-3 text-center text-white sm:px-5 sm:py-4">
            <h2 className="font-display text-base font-extrabold sm:text-xl">
              Today’s fast game results
            </h2>
            <p className="mt-1 text-[11px] font-semibold text-brand-100 sm:text-xs">
              Yesterday and today results by scheduled time
            </p>
          </div>
          <div className="grid grid-cols-[1.45fr_.65fr_.65fr] bg-charcoal px-3 py-2.5 text-[10px] font-extrabold uppercase tracking-wide text-white sm:px-5 sm:text-xs">
            <span>Game / time</span>
            <span className="text-center">Yesterday</span>
            <span className="text-center">Today</span>
          </div>
          <div>
            {data.games.map((game, index) => (
              <article
                key={game.name}
                className={`grid min-h-[66px] grid-cols-[1.45fr_.65fr_.65fr] items-center border-b border-slate-300 px-3 py-2.5 last:border-b-0 sm:min-h-[72px] sm:px-5 ${index === 0 ? "border-l-4 border-l-highlight bg-highlight/20" : ""}`}
              >
                <div className="min-w-0 pr-2">
                  <h3 className="truncate text-[13px] font-extrabold uppercase leading-5 text-slate-950 sm:text-base">
                    {game.name}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                    <ClockIcon className="h-3 w-3 shrink-0" />
                    {game.time}
                  </p>
                </div>
                <p className="text-center font-display text-lg font-extrabold tabular-nums text-slate-700 sm:text-2xl">
                  {game.yesterday}
                </p>
                <p
                  className={`text-center font-display text-xl font-extrabold tabular-nums sm:text-3xl ${game.today ? "text-brand-700" : "text-coral-500"}`}
                >
                  {game.today ?? "XX"}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="schedule"
        className="border-y border-slate-300 bg-paper py-8 sm:py-12"
      >
        <div className="page-shell">
          <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-brand-700 bg-white p-3 text-ink shadow-card sm:p-4">
            <div className="rounded-xl border border-brand-500 bg-gradient-to-b from-brand-50 to-white px-4 py-5 sm:px-6">
              <p className="text-center text-[11px] font-extrabold text-brand-700">
                दैनिक परिणाम समय सारणी
              </p>
              <div className="mt-2 flex items-center justify-center gap-2 text-brand-700">
                <CrownIcon className="h-5 w-5" />
                <h2 className="font-display text-lg font-extrabold text-brand-950 sm:text-xl">
                  {data.contact.khaiwalName}
                </h2>
                <CrownIcon className="h-5 w-5" />
              </div>
              <div className="mt-5 overflow-hidden rounded-lg border border-slate-300 bg-white px-3 sm:px-4">
                {data.games.map((game) => (
                  <div
                    key={game.name}
                    className="flex min-h-11 items-center border-b border-slate-200 text-[11px] font-extrabold last:border-b-0 sm:text-xs"
                  >
                    <span className="shrink-0 uppercase text-slate-800">
                      {game.name}
                    </span>
                    <span
                      className="mx-2 min-w-3 flex-1 border-b border-dashed border-brand-700"
                      aria-hidden="true"
                    />
                    <span className="shrink-0 tabular-nums text-brand-700">
                      {game.time}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-[10px] font-semibold leading-5 text-slate-500">
                Timings are shown for informational reference and may change.
              </p>
              {(data.contact.whatsappNumber || data.contact.paymentNumber) && (
                <div className="mt-4 grid gap-2 border-t border-brand-200 pt-4 text-center text-xs font-bold text-brand-900">
                  {data.contact.whatsappNumber && (
                    <a
                      className="rounded-lg bg-brand-100 px-3 py-2 hover:bg-brand-200"
                      href={`https://wa.me/${data.contact.whatsappNumber.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp: {data.contact.whatsappNumber}
                    </a>
                  )}
                  {data.contact.paymentNumber && (
                    <p>Payment number: {data.contact.paymentNumber}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="monthly-chart" className="bg-paper py-8 text-ink sm:py-12">
        <div className="page-shell">
          <div className="overflow-hidden rounded-2xl border border-brand-300 bg-white shadow-card">
            <div className="border-b border-brand-700 bg-brand-500 px-4 py-6 text-center text-white">
              <div className="flex items-center justify-center gap-2 text-white">
                <ChartIcon className="h-5 w-5" />
                <h2 className="font-display text-lg font-extrabold uppercase sm:text-2xl">
                  {MONTHS[chartMonth]} month chart {chartYear}
                </h2>
              </div>
              <p className="mt-1 text-[10px] text-white/90 sm:text-xs">
                Search games or browse by month and year
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                setAppliedSearch(chartSearch.trim());
              }}
              className="grid gap-3 border-b border-brand-300 bg-highlight p-3 sm:grid-cols-[1.2fr_.9fr_.9fr_auto] sm:p-4"
            >
              <label className="block">
                <span className="mb-1 block text-[9px] font-extrabold uppercase text-ink">
                  Game
                </span>
                <span className="relative block">
                  <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={chartSearch}
                    onChange={(event) => setChartSearch(event.target.value)}
                    placeholder="Search game"
                    className="h-11 w-full rounded-lg border border-brand-400 bg-white pl-9 pr-3 text-sm text-ink outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-1 block text-[9px] font-extrabold uppercase text-ink">
                  Month
                </span>
                <select
                  value={chartMonth}
                  onChange={(event) =>
                    setChartMonth(Number(event.target.value))
                  }
                  className="h-11 w-full rounded-lg border border-brand-400 bg-white px-3 text-sm font-bold text-ink outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                >
                  {MONTHS.map((month, index) => (
                    <option
                      key={month}
                      value={index}
                      disabled={chartYear === maxYear && index > maxMonth}
                    >
                      {month}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[9px] font-extrabold uppercase text-ink">
                  Year
                </span>
                <select
                  value={chartYear}
                  onChange={(event) => {
                    const year = Number(event.target.value);
                    setChartYear(year);
                    if (year === maxYear && chartMonth > maxMonth)
                      setChartMonth(maxMonth);
                  }}
                  className="h-11 w-full rounded-lg border border-brand-400 bg-white px-3 text-sm font-bold text-ink outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                >
                  {Array.from(
                    { length: maxYear - MIN_CHART_YEAR + 1 },
                    (_, index) => maxYear - index,
                  ).map((year) => (
                    <option key={year}>{year}</option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                className="min-h-11 self-end rounded-lg bg-brand-700 px-5 text-xs font-extrabold text-white transition hover:bg-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                Search
              </button>
            </form>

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
                {chartGroups.map((indices, index) => (
                  <DarkChartTable
                    key={`${appliedSearch}-${index}`}
                    headers={data.chartHeaders}
                    indices={indices}
                    rows={chartRows}
                  />
                ))}
              </div>
            ) : (
              <div className="px-4 py-10 text-center text-sm font-semibold text-slate-500">
                No game found for “{appliedSearch}”.
              </div>
            )}

            <div className="grid grid-cols-2 border-t border-slate-300 bg-white">
              <button
                type="button"
                disabled={!canGoPrevious}
                onClick={() => moveChartMonth(-1)}
                className="flex min-h-14 items-center justify-center gap-2 border-r border-brand-200 text-xs font-extrabold text-brand-700 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronIcon className="h-4 w-4 rotate-90" />
                {MONTHS[(chartMonth + 11) % 12]}{" "}
                {chartMonth === 0 ? chartYear - 1 : chartYear}
              </button>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => moveChartMonth(1)}
                className="flex min-h-14 items-center justify-center gap-2 text-xs font-extrabold text-brand-700 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-30"
              >
                {MONTHS[(chartMonth + 1) % 12]}{" "}
                {chartMonth === 11 ? chartYear + 1 : chartYear}
                <ChevronIcon className="h-4 w-4 -rotate-90" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-300 bg-paper py-8 sm:py-12">
        <div className="page-shell space-y-6">
          <article className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-sm">
            <header className="bg-brand-500 px-4 py-4 text-center text-white">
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
            <header className="bg-brand-500 px-4 py-4 text-center text-white">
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
            <header className="bg-brand-500 px-4 py-4 text-center text-white">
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
            <header className="bg-coral-500 px-4 py-4 text-center text-white">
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

      <footer className="bg-charcoal py-7 text-slate-200">
        <div className="page-shell text-center">
          <p className="font-display text-sm font-extrabold text-white">
            SATTA OF KING
          </p>
          <p className="mx-auto mt-2 max-w-3xl text-[11px] leading-5 text-brand-200 sm:text-xs">
            18+ · Information and historical reference only. We do not accept
            wagers, facilitate gameplay, or guarantee future results.
          </p>
        </div>
      </footer>
    </main>
  );
}

function DarkChartTable({
  headers,
  indices,
  rows,
}: {
  headers: string[];
  indices: number[];
  rows: HomePageData["chartRows"];
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-300">
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">
          Monthly results for{" "}
          {indices.map((index) => headers[index]).join(", ")}
        </caption>
        <thead>
          <tr className="bg-brand-500 text-sm font-extrabold uppercase text-white sm:text-base">
            <th className="w-[14%] border-r border-brand-700 px-1 py-3">
              Date
            </th>
            {indices.map((index) => (
              <th
                key={headers[index]}
                className="border-r border-brand-700 px-0.5 py-3 leading-3 last:border-r-0"
                title={headers[index]}
              >
                {headers[index].replaceAll(" ", "")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={`${indices.join("-")}-${row.date}`}
              className={rowIndex % 2 ? "bg-paper" : "bg-white"}
            >
              <th className="border-r border-t border-slate-300 px-1 py-2 text-center text-sm font-extrabold tabular-nums text-coral-600 sm:text-[10px]">
                {Number(row.date.split("-")[0])}
              </th>
              {indices.map((index) => (
                <td
                  key={`${row.date}-${index}`}
                  className="border-r border-t border-slate-300 px-0.5 py-2 text-center font-display text-[10px] font-extrabold tabular-nums text-slate-800 last:border-r-0 sm:text-xs"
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
