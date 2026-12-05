import { RESULT_GAMES, RESULT_GAME_KEYS } from "./game-config";
import { connectToResultsDatabase } from "./mongodb";
import { getLuckyResultModel } from "./models/lucky-result";

export type ResultRecord = {
  game: string;
  date: string;
  resultNumber: string;
  updatedAt?: Date;
};

const aliases: Record<string, string> = {
  disawar: "disawer", desawar: "disawer", desawer: "disawer",
  ghaziabad: "gaziyabad", "mathura-city": "mathura",
};

export function resultGameKey(name: string): string {
  const key = name.toLowerCase().trim().replace(/[\s_]+/g, "-");
  return aliases[key] ?? key;
}

export function resultValue(value: unknown): string | null {
  const number = String(value ?? "").trim();
  return /^\d{1,2}$/.test(number) ? number.padStart(2, "0") : null;
}

// The live feed uses game IDs and resultDate/result. Local admin corrections
// use game keys and date/resultNumber, and take precedence for the same day.
export async function getResultRecords(from: string, to: string): Promise<ResultRecord[]> {
  const connection = await connectToResultsDatabase();
  const games = await connection.collection("games").find({}, {
    projection: { name: 1 },
  }).toArray();
  const supported = new Set<string>(RESULT_GAME_KEYS);
  const gameKeys = new Map(games.map(game => [String(game._id), resultGameKey(String(game.name ?? ""))]));
  const ids = games.filter(game => supported.has(gameKeys.get(String(game._id)) ?? "")).map(game => game._id);
  const model = await getLuckyResultModel();
  const [feed, overrides] = await Promise.all([
    connection.collection("gameresults").find({
      game: { $in: [...ids, ...ids.map(String)] },
      resultDate: { $gte: from, $lte: to },
    }, { projection: { game: 1, resultDate: 1, result: 1, updatedAt: 1 } }).sort({ updatedAt: 1 }).toArray(),
    model.find({ game: { $in: [...RESULT_GAME_KEYS, ...RESULT_GAMES.map(game => resultGameKey(game.name))] }, date: { $gte: from, $lte: to } })
      .select("game date resultNumber updatedAt -_id").sort({ updatedAt: 1 }).lean(),
  ]);
  const records = new Map<string, ResultRecord>();
  for (const row of feed) {
    const game = gameKeys.get(String(row.game));
    const resultNumber = resultValue(row.result);
    if (game && resultNumber !== null) records.set(`${game}|${row.resultDate}`, {
      game, date: String(row.resultDate), resultNumber, updatedAt: row.updatedAt,
    });
  }
  for (const row of overrides as unknown as ResultRecord[]) {
    const resultNumber = resultValue(row.resultNumber);
    if (resultNumber !== null) records.set(`${row.game}|${row.date}`, { ...row, resultNumber });
  }
  return Array.from(records.values());
}
