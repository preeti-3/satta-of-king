import { NextResponse } from "next/server";
import { getHomePageData } from "@/lib/content";

export async function GET() {
  const data = await getHomePageData();
  return NextResponse.json(data, {
    status: data.resultsUnavailable ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
