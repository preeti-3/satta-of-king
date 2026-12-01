import { NextResponse } from "next/server";
import { RESULT_GAMES, RESULT_GAME_KEYS } from "@/lib/game-config";
import { getLuckyResultModel } from "@/lib/models/lucky-result";
import { istDateKey } from "@/lib/result-dates";

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month > istDateKey().slice(0, 7)) {
    return NextResponse.json({ error: "Invalid month" }, { status: 400 });
  }
  if (!process.env.EXTRA_GAMES_MONGODB_URI) {
    return NextResponse.json({ error: "Results are unavailable" }, { status: 503 });
  }
  try {
    const model = await getLuckyResultModel();
    const results = await model.find({
      game: { $in: RESULT_GAME_KEYS },
      date: { $gte: `${month}-01`, $lte: `${month}-31` },
    }).select("game date resultNumber updatedAt -_id").sort({ updatedAt: 1 }).lean() as unknown as Array<{ game: string; date: string; resultNumber: string }>;
    const latest = new Map(results.map((result) => [`${result.game}|${result.date}`, result.resultNumber]));
    const [year, monthNumber] = month.split("-").map(Number);
    const days = new Date(year, monthNumber, 0).getDate();
    const rows = Array.from({ length: days }, (_, index) => {
      const day = String(index + 1).padStart(2, "0");
      const date = `${month}-${day}`;
      return { date: `${day}-${month.slice(5)}`, values: RESULT_GAMES.map((game) => latest.get(`${game.key}|${date}`) ?? "--") };
    });
    return NextResponse.json({ month, rows });
  } catch (error) {
    console.error("Unable to load monthly results:", error);
    return NextResponse.json({ error: "Unable to load monthly results" }, { status: 500 });
  }
}
