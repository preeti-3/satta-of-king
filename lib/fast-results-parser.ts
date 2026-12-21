import { isValidDateKey, istDateKey } from "./result-dates";

export const FAST_RESULTS_URL = "https://satta-king-fast.com/";
export type FastGame = {
  key: string;
  name: string;
  time: string;
  yesterday: string | null;
  today: string | null;
};
export type FastSnapshot = {
  date: string;
  yesterdayDate: string;
  sourceUpdatedAt: string;
  fetchedAt: string;
  games: FastGame[];
};

function text(html: string): string {
  return html.replace(/<[^>]*>/g, " ")
    .replace(/&#(x[0-9a-f]+|\d+);/gi, (_, code: string) => {
      const value = code[0].toLowerCase() === "x" ? parseInt(code.slice(1), 16) : Number(code);
      return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : "";
    })
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"').replace(/&apos;|&#39;/gi, "'")
    .replace(/\s+/g, " ").trim();
}

function field(row: string, tag: string, className: string): string | null {
  const match = row.match(new RegExp(`<${tag}\\b[^>]*class=["'][^"']*\\b${className}\\b[^"']*["'][^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? text(match[1]) : null;
}

function number(value: string | null): string | null {
  if (value === null) throw new Error("Missing result column");
  if (/^\d{1,2}$/.test(value)) return value.padStart(2, "0");
  if (/^(?:XX|--|WAIT|WAITING|PENDING)?$/i.test(value)) return null;
  throw new Error("Unrecognized result value");
}

export function parseFastResults(html: string, fetchedAt = new Date()): FastSnapshot {
  const timestamp = html.match(/<time\b[^>]*datetime=["']([^"']+)["']/i)?.[1];
  const updated = new Date(timestamp ?? "");
  if (!timestamp || Number.isNaN(updated.getTime())) throw new Error("Source date is missing");
  const date = istDateKey(updated);
  if (!isValidDateKey(date)) throw new Error("Invalid source date");
  const yesterdayDate = istDateKey(new Date(new Date(`${date}T00:00:00+05:30`).getTime() - 86400000));
  const games = new Map<string, FastGame>();
  for (const match of Array.from(html.matchAll(/<tr\b[^>]*class=["'][^"']*\bgame-result\b[^"']*["'][^>]*>([\s\S]*?)<\/tr>/gi))) {
    const row = match[0];
    const rawTime = field(row, "h3", "game-time");
    // The source also inserts advertisements using the game-result class.
    if (!rawTime) {
      if (field(row, "td", "today-number") !== null) throw new Error("Missing game time");
      continue;
    }
    const name = field(row, "h3", "game-name");
    const key = row.match(/\bid=["']([^"']+)["']/i)?.[1].toLowerCase();
    const timeMatch = rawTime.match(/(?:^|\s)(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!name || !key || !/^[a-z0-9_-]+$/.test(key) || !timeMatch || Number(timeMatch[1]) < 1 || Number(timeMatch[1]) > 12 || Number(timeMatch[2]) > 59) {
      throw new Error("Invalid game details");
    }
    const game: FastGame = {
      key, name,
      time: `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]} ${timeMatch[3].toUpperCase()}`,
      yesterday: number(field(row, "td", "yesterday-number")),
      today: number(field(row, "td", "today-number")),
    };
    const existing = games.get(key);
    if (existing && JSON.stringify(existing) !== JSON.stringify(game)) throw new Error("Conflicting duplicate game");
    games.set(key, game);
  }
  if (!games.size) throw new Error("No result rows found");
  return { date, yesterdayDate, sourceUpdatedAt: updated.toISOString(), fetchedAt: fetchedAt.toISOString(), games: Array.from(games.values()) };
}

// Match columns by their actual IST dates when a saved snapshot crosses midnight.
export function gamesForDate(snapshot: FastSnapshot, today = istDateKey()): FastGame[] {
  const yesterday = istDateKey(new Date(new Date(`${today}T00:00:00+05:30`).getTime() - 86400000));
  const resultFor = (game: FastGame, date: string) => date === snapshot.date ? game.today : date === snapshot.yesterdayDate ? game.yesterday : null;
  return snapshot.games.map(game => ({ ...game, today: resultFor(game, today), yesterday: resultFor(game, yesterday) }));
}
