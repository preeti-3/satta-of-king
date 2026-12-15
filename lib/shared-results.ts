import type { Connection } from "mongoose";
import { resultGameKey } from "./result-catalog";
import { isValidDateKey, istDateKey } from "./result-dates";

export type ResultRecord = { game: string; date: string; resultNumber: string; updatedAt?: Date };
type Row = Record<string, unknown>;

// Sources are ordered from fallback archives to authoritative shared records.
export function mergeResultSources(...sources: ResultRecord[][]): ResultRecord[] {
  const records = new Map<string, ResultRecord>();
  for (const source of sources) for (const row of source) records.set(`${row.game}|${row.date}`, row);
  return Array.from(records.values());
}
// Lucky's homepage reads these six from its existing externalgames snapshots.
// Other built-in markets use explicitly dated results.
export const SNAPSHOT_GAME_KEYS = new Set(["sadar-bazar", "gwalior", "delhi-matka", "agra", "alwar", "dwarka"]);

function ordered(rows: Row[]): Row[] {
  const time = (row: Row) => new Date(String(row.updatedAt ?? row.fetchedAt ?? "")).getTime() || 0;
  return [...rows].sort((a, b) => time(a) - time(b) || String(a._id ?? "").localeCompare(String(b._id ?? "")));
}

export function normalizeDatedResults(rows: Row[], keys: Set<string>, from: string, to: string): ResultRecord[] {
  const records = new Map<string, ResultRecord>();
  for (const row of ordered(rows)) {
    const game = resultGameKey(String(row.game ?? ""));
    const date = String(row.date ?? "");
    const value = String(row.resultNumber ?? "").trim();
    if (!keys.has(game) || !isValidDateKey(date) || date < from || date > to || !/^\d{1,2}$/.test(value)) continue;
    const updatedAt = row.updatedAt ? new Date(String(row.updatedAt)) : undefined;
    records.set(`${game}|${date}`, { game, date, resultNumber: value.padStart(2, "0"), updatedAt });
  }
  return Array.from(records.values());
}

export function mergeLuckyResults(dated: Row[], snapshots: Row[], keys: Set<string>, from: string, to: string): ResultRecord[] {
  const records = new Map(normalizeDatedResults(dated, keys, from, to).map(row => [`${row.game}|${row.date}`, row]));
  for (const row of ordered(snapshots)) {
    const game = resultGameKey(String(row.name ?? ""));
    if (!keys.has(game) || !SNAPSHOT_GAME_KEYS.has(game) || !row.fetchedAt) continue;
    const fetchedAt = new Date(String(row.fetchedAt));
    if (Number.isNaN(fetchedAt.getTime())) continue;
    const today = istDateKey(fetchedAt);
    const yesterday = istDateKey(new Date(new Date(`${today}T00:00:00+05:30`).getTime() - 86400000));
    const rows = normalizeDatedResults([
      { game, date: yesterday, resultNumber: row.yesterdayResult, updatedAt: fetchedAt },
      { game, date: today, resultNumber: row.todayResult, updatedAt: fetchedAt },
    ], keys, from, to);
    for (const record of rows) records.set(`${game}|${record.date}`, record);
  }
  return Array.from(records.values());
}

export async function readLuckyResults(connection: Connection, keys: Set<string>, from: string, to: string): Promise<ResultRecord[]> {
  const [dated, snapshots] = await Promise.all([
    connection.collection("results").find({ date: { $gte: from, $lte: to } }, { projection: { game: 1, date: 1, resultNumber: 1, updatedAt: 1 } }).sort({ updatedAt: 1, _id: 1 }).toArray(),
    Array.from(keys).some(key => SNAPSHOT_GAME_KEYS.has(key))
      ? connection.collection("externalgames").find({ source: "a7satta" }, { projection: { name: 1, fetchedAt: 1, todayResult: 1, yesterdayResult: 1 } }).sort({ fetchedAt: 1, _id: 1 }).toArray()
      : Promise.resolve([]),
  ]);
  return mergeLuckyResults(dated, snapshots, keys, from, to);
}

export async function readExtraResults(connection: Connection, keys: Set<string>, from: string, to: string): Promise<ResultRecord[]> {
  const games = await connection.collection("games").find({ isActive: true }, { projection: { name: 1 } }).toArray();
  const selected = games.filter(game => keys.has(resultGameKey(String(game.name ?? ""))));
  const gameKeys = new Map(selected.map(game => [String(game._id), resultGameKey(String(game.name))]));
  const ids = selected.map(game => game._id);
  const rows = await connection.collection("gameresults").find({ game: { $in: [...ids, ...ids.map(String)] }, resultDate: { $gte: from, $lte: to } }).sort({ updatedAt: 1, _id: 1 }).toArray();
  return normalizeDatedResults(rows.map(row => ({ ...row, game: gameKeys.get(String(row.game)), date: row.resultDate, resultNumber: row.result })), keys, from, to);
}
