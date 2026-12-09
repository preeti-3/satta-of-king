import { RESULT_GAMES } from "./game-config";
import { resultGameKey } from "./result-catalog";
import { isValidDateKey, istDateKey } from "./result-dates";
import type { ResultRecord } from "./results";

export const FIRST_CHART_YEAR = 2014;
export const CHART_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function yearlyChartHref(marketName: string, year: number) {
  const slug = marketName.toLowerCase().trim().replace(/\s+/g, "-");
  return `/chart/${slug}-${year}`;
}

export function parseYearlyChartSlug(slug: string, today = istDateKey(), games: readonly { key: string; name: string; time: string }[] = RESULT_GAMES) {
  const match = slug.match(/^([a-z]+(?:-[a-z]+)*)-(\d{4})$/);
  if (!match) return null;
  const year = Number(match[2]);
  if (year < FIRST_CHART_YEAR || year > Number(today.slice(0, 4))) return null;
  const key = resultGameKey(match[1]);
  const game = games.find(game => game.key === key || resultGameKey(game.name) === key);
  return game ? { game, year, href: yearlyChartHref(game.name, year) } : null;
}

export function buildYearlyChartRows(year: number, records: ResultRecord[], today = istDateKey()) {
  const values = new Map(records.filter(record => record.date.startsWith(`${year}-`) && record.date <= today && isValidDateKey(record.date)).map(record => [record.date, record.resultNumber]));
  return Array.from({ length: 31 }, (_, index) => {
    const day = index + 1;
    return {
      day,
      months: CHART_MONTHS.map((_, month) => {
        const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        if (!isValidDateKey(date)) return { date: null, value: null, future: false };
        return { date, value: values.get(date) ?? null, future: date > today };
      }),
    };
  });
}
