import { NextResponse } from "next/server";
import { getResultFeed } from "@/lib/results";
import { istDateKey, visibleChartDays } from "@/lib/result-dates";

export const dynamic = "force-dynamic";
export const revalidate = 0;
const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month > istDateKey().slice(0, 7)) {
    return NextResponse.json({ error: "Invalid month" }, { status: 400, headers });
  }
  try {
    const feed = await getResultFeed(`${month}-01`, `${month}-31`);
    if (feed.unavailableMarkets.length === feed.games.length) return NextResponse.json({ error: "Results are unavailable" }, { status: 503, headers });
    const latest = new Map(feed.records.map((result) => [`${result.game}|${result.date}`, result.resultNumber]));
    const days = visibleChartDays(month);
    const rows = Array.from({ length: days }, (_, index) => {
      const day = String(index + 1).padStart(2, "0");
      const date = `${month}-${day}`;
      return { date: `${day}-${month.slice(5)}`, values: feed.games.map((game) => latest.get(`${game.key}|${date}`) ?? "--") };
    });
    return NextResponse.json({ month, rows, headers: feed.games.map(game => game.name), unavailableMarkets: feed.unavailableMarkets }, { headers });
  } catch (error) {
    console.error("Unable to load monthly results:", error);
    return NextResponse.json({ error: "Unable to load monthly results" }, { status: 500, headers });
  }
}
