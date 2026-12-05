import { NextResponse } from "next/server";
import { RESULT_GAMES } from "@/lib/game-config";
import { getResultRecords } from "@/lib/results";
import { istDateKey, visibleChartDays } from "@/lib/result-dates";

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month > istDateKey().slice(0, 7)) {
    return NextResponse.json({ error: "Invalid month" }, { status: 400 });
  }
  if (!process.env.EXTRA_GAMES_MONGODB_URI) {
    return NextResponse.json({ error: "Results are unavailable" }, { status: 503 });
  }
  try {
    const results = await getResultRecords(`${month}-01`, `${month}-31`);
    const latest = new Map(results.map((result) => [`${result.game}|${result.date}`, result.resultNumber]));
    const days = visibleChartDays(month);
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
