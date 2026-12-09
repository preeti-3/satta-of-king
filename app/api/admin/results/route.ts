import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSiteResultModel } from "@/lib/models/site-result";
import { isValidDateKey, istDateKey } from "@/lib/result-dates";
import { getResultFeed } from "@/lib/results";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const date = new URL(request.url).searchParams.get("date") ?? istDateKey();
  if (!isValidDateKey(date)) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  try {
    const feed = await getResultFeed(date, date);
    const latest = new Map(feed.records.map((row) => [row.game, row]));
    return NextResponse.json({ date, games: feed.games.map((game) => ({ ...game, resultNumber: latest.get(game.key)?.resultNumber ?? "" })), unavailableMarkets: feed.unavailableMarkets });
  } catch (error) {
    console.error("Unable to load results:", error);
    return NextResponse.json({ error: "Unable to load results" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const game = String(body?.game ?? "");
  const date = String(body?.date ?? "");
  const resultNumber = String(body?.resultNumber ?? "").trim();
  if (!game || !isValidDateKey(date) || date > istDateKey() || !/^\d{2}$/.test(resultNumber)) {
    return NextResponse.json({ error: "Choose a game, valid date up to today, and a two digit result" }, { status: 400 });
  }
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: "MONGODB_URI is not configured" }, { status: 503 });
  }
  try {
    const feed = await getResultFeed(date, date);
    if (!feed.games.some((item) => item.key === game)) {
      return NextResponse.json({ error: "Choose an available game" }, { status: 400 });
    }
    const model = await getSiteResultModel();
    const existing = await model.findOne({ game, date }).sort({ updatedAt: -1 });
    if (existing) {
      existing.resultNumber = resultNumber;
      await existing.save();
    } else {
      await model.create({ game, date, resultNumber });
    }
    revalidatePath("/");
    revalidatePath("/chart", "layout");
    return NextResponse.json({ ok: true, game, date, resultNumber, updated: Boolean(existing) });
  } catch (error) {
    console.error("Unable to save result:", error);
    return NextResponse.json({ error: "Unable to save result" }, { status: 500 });
  }
}
