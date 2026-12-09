import { connectToResultsDatabase } from "./mongodb";
import { getSiteResultModel } from "./models/site-result";
import { getSiteContent } from "./site-content";
import { resultGameKey } from "./result-catalog";
import { LUCKY_GAME_KEYS, RESULT_GAMES } from "./game-config";
import { isValidDateKey } from "./result-dates";
import type { MarketDefinition } from "./types";
import { getDefaultHomePageData } from "./default-data";

export type ResultRecord = { game: string; date: string; resultNumber: string; updatedAt?: Date };
export type ResultSource = "extra" | "lucky" | "manual";

export function resultSource(game: string): ResultSource {
  const key = resultGameKey(game);
  return LUCKY_GAME_KEYS.has(key) ? "lucky" : RESULT_GAMES.some(item => item.key === key) ? "extra" : "manual";
}

function resultValue(value: unknown): string | null {
  const number = String(value ?? "").trim();
  return /^\d{1,2}$/.test(number) ? number.padStart(2, "0") : null;
}

export async function getResultCatalog(): Promise<MarketDefinition[]> {
  return (await getSiteContent().catch(() => null))?.markets ?? getDefaultHomePageData().markets;
}

async function readFeed(source: "extra" | "lucky", from: string, to: string, keys: Set<string>) {
  const connection = await connectToResultsDatabase(source);
  const games = await connection.collection("games").find({}, { projection: { name: 1 } }).toArray();
  const gameKeys = new Map(games.map(game => [String(game._id), resultGameKey(String(game.name ?? ""))]));
  const ids = games.filter(game => keys.has(gameKeys.get(String(game._id)) ?? "")).map(game => game._id);
  const [feed, dated] = await Promise.all([
    connection.collection("gameresults").find({ game: { $in: [...ids, ...ids.map(String)] }, resultDate: { $gte: from, $lte: to } }, { projection: { game: 1, resultDate: 1, result: 1, updatedAt: 1 } }).sort({ updatedAt: 1 }).toArray(),
    connection.collection("results").find({ date: { $gte: from, $lte: to } }, { projection: { game: 1, date: 1, resultNumber: 1, updatedAt: 1 } }).sort({ updatedAt: 1 }).toArray(),
  ]);
  const records = new Map<string, ResultRecord>();
  const normalized: ResultRecord[] = [
    ...feed.map(row => ({ game: gameKeys.get(String(row.game)) ?? "", date: String(row.resultDate), resultNumber: String(row.result ?? ""), updatedAt: row.updatedAt })),
    ...dated.map(row => ({ game: String(row.game ?? ""), date: String(row.date ?? ""), resultNumber: String(row.resultNumber ?? ""), updatedAt: row.updatedAt })),
  ];
  for (const row of normalized) {
    const game = resultGameKey(row.game);
    const value = resultValue(row.resultNumber);
    if (keys.has(game) && isValidDateKey(row.date) && value !== null) records.set(`${game}|${row.date}`, { ...row, game, resultNumber: value });
  }
  return Array.from(records.values());
}

export async function getResultFeed(from: string, to: string, gameKey?: string) {
  const games = await getResultCatalog();
  const selected = games.filter(game => !gameKey || game.key === gameKey);
  const unavailableSources: ResultSource[] = [];
  const keysFor = (source: ResultSource) => new Set(selected.filter(game => resultSource(game.key) === source).map(game => game.key));
  const results = await Promise.allSettled([
    keysFor("extra").size ? readFeed("extra", from, to, keysFor("extra")) : Promise.resolve([]),
    keysFor("lucky").size ? readFeed("lucky", from, to, keysFor("lucky")) : Promise.resolve([]),
    getSiteResultModel().then(model => model.find({ game: { $in: selected.map(game => game.key) }, date: { $gte: from, $lte: to } }).select("game date resultNumber updatedAt -_id").sort({ updatedAt: 1 }).lean()),
  ]);
  const records = new Map<string, ResultRecord>();
  results.forEach((result, index) => {
    if (result.status === "rejected") { unavailableSources.push((["extra", "lucky", "manual"] as const)[index]); return; }
    for (const row of result.value as ResultRecord[]) {
      const value = resultValue(row.resultNumber);
      if (value !== null) records.set(`${row.game}|${row.date}`, { ...row, resultNumber: value });
    }
  });
  const unavailableMarkets = selected.filter(game => unavailableSources.includes(resultSource(game.key))).map(game => game.name);
  return { games, records: Array.from(records.values()), unavailableSources, unavailableMarkets };
}

export async function getResultRecords(from: string, to: string, gameKey?: string): Promise<ResultRecord[]> {
  const feed = await getResultFeed(from, to, gameKey);
  if (gameKey && feed.unavailableSources.includes(resultSource(gameKey))) throw new Error("Market results are temporarily unavailable");
  return feed.records;
}
