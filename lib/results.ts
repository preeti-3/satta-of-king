import { connectToDatabase, connectToResultsDatabase } from "./mongodb";
import { getSiteContent } from "./site-content";
import { resultGameKey } from "./result-catalog";
import { RESULT_GAMES } from "./game-config";
import type { MarketDefinition } from "./types";
import { getDefaultHomePageData } from "./default-data";
import { readLuckyResults, readExtraResults, normalizeDatedResults, mergeResultSources, SNAPSHOT_GAME_KEYS, type ResultRecord } from "./shared-results";

export type { ResultRecord } from "./shared-results";
export type ResultSource = "extra" | "lucky" | "manual";
const builtInKeys = new Set<string>(RESULT_GAMES.map(game => game.key));
// Existing extra-games archives are fallback data; Lucky's live source wins.
const archiveKeys = new Set(["disawer", "delhi-bazar", "shri-ganesh", "faridabad", "gaziyabad", "gali"]);

export function resultSource(game: string): ResultSource {
  return builtInKeys.has(resultGameKey(game)) ? "lucky" : "manual";
}

export async function getResultCatalog(): Promise<MarketDefinition[]> {
  return (await getSiteContent().catch(() => null))?.markets ?? getDefaultHomePageData().markets;
}

export async function getResultFeed(from: string, to: string, gameKey?: string) {
  const games = await getResultCatalog();
  const selected = games.filter(game => !gameKey || game.key === resultGameKey(gameKey));
  const luckyKeys = new Set(selected.filter(game => resultSource(game.key) === "lucky").map(game => game.key));
  const manualKeys = new Set(selected.filter(game => resultSource(game.key) === "manual").map(game => game.key));
  const extraKeys = new Set(Array.from(luckyKeys).filter(key => archiveKeys.has(key)));
  const importedKeys = new Set(Array.from(luckyKeys).filter(key => SNAPSHOT_GAME_KEYS.has(key)));
  const results = await Promise.allSettled([
    importedKeys.size ? connectToDatabase().then(async db => {
      if (!db) throw new Error("MONGODB_URI is not configured");
      // Preserve history already imported before the copier was removed.
      // This collection is a read-only fallback; shared live records win below.
      const rows = await db.connection.collection("lucky_website_results").find({ game: { $in: Array.from(importedKeys) }, date: { $gte: from, $lte: to } }).sort({ updatedAt: 1, _id: 1 }).toArray();
      return normalizeDatedResults(rows, importedKeys, from, to);
    }) : Promise.resolve([]),
    extraKeys.size ? connectToResultsDatabase("extra").then(db => readExtraResults(db, extraKeys, from, to)) : Promise.resolve([]),
    luckyKeys.size ? connectToResultsDatabase("lucky").then(db => readLuckyResults(db, luckyKeys, from, to)) : Promise.resolve([]),
    manualKeys.size ? connectToDatabase().then(async db => {
      if (!db) throw new Error("MONGODB_URI is not configured");
      const rows = await db.connection.collection("results").find({ date: { $gte: from, $lte: to } }).sort({ updatedAt: 1, _id: 1 }).toArray();
      return normalizeDatedResults(rows, manualKeys, from, to);
    }) : Promise.resolve([]),
  ]);
  const sources = [null, "extra", "lucky", "manual"] as const;
  const unavailableSources: ResultSource[] = [];
  const recordSets: ResultRecord[][] = [];
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      const source = sources[index];
      if (source) unavailableSources.push(source);
      return;
    }
    recordSets.push(result.value);
  });
  const unavailableMarkets = selected.filter(game => unavailableSources.includes(resultSource(game.key))).map(game => game.name);
  return { games, records: mergeResultSources(...recordSets), unavailableSources, unavailableMarkets };
}

export async function getResultRecords(from: string, to: string, gameKey?: string): Promise<ResultRecord[]> {
  const feed = await getResultFeed(from, to, gameKey);
  if (gameKey && feed.games.some(game => game.key === resultGameKey(gameKey) && feed.unavailableMarkets.includes(game.name))) throw new Error("Market results are temporarily unavailable");
  return feed.records;
}
