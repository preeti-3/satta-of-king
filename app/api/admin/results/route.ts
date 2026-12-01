import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { RESULT_GAMES, RESULT_GAME_KEYS } from "@/lib/game-config";
import { getLuckyResultModel } from "@/lib/models/lucky-result";
import { isValidDateKey, istDateKey } from "@/lib/result-dates";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const date = new URL(request.url).searchParams.get("date") ?? istDateKey();
  if (!isValidDateKey(date)) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  if (!process.env.EXTRA_GAMES_MONGODB_URI) return NextResponse.json({ error: "EXTRA_GAMES_MONGODB_URI is not configured" }, { status: 503 });
  try {
    const model = await getLuckyResultModel();
    const rows = await model.find({ date, game: { $in: RESULT_GAME_KEYS } })
      .select("game resultNumber updatedAt -_id")
      .sort({ updatedAt: 1 })
      .lean() as unknown as Array<{ game: string; resultNumber: string; updatedAt?: Date }>;
    const latest = new Map(rows.map((row) => [row.game, row]));
    return NextResponse.json({ date, games: RESULT_GAMES.map((game) => ({ ...game, resultNumber: latest.get(game.key)?.resultNumber ?? "" })) });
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
  if (!RESULT_GAME_KEYS.includes(game as (typeof RESULT_GAME_KEYS)[number]) || !isValidDateKey(date) || date > istDateKey() || !/^\d{2}$/.test(resultNumber)) {
    return NextResponse.json({ error: "Choose a game, valid date up to today, and a two digit result" }, { status: 400 });
  }
  if (!process.env.EXTRA_GAMES_MONGODB_URI) {
    return NextResponse.json({ error: "EXTRA_GAMES_MONGODB_URI is not configured" }, { status: 503 });
  }
  try {
    const model = await getLuckyResultModel();
    const existing = await model.findOne({ game, date }).sort({ updatedAt: -1 });
    if (existing) {
      existing.resultNumber = resultNumber;
      await existing.save();
    } else {
      await model.create({ game, date, resultNumber });
    }
    revalidatePath("/");
    return NextResponse.json({ ok: true, game, date, resultNumber, updated: Boolean(existing) });
  } catch (error) {
    console.error("Unable to save result:", error);
    return NextResponse.json({ error: "Unable to save result" }, { status: 500 });
  }
}
