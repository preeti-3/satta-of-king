import { NextResponse } from "next/server";
import { getHomePageData } from "@/lib/content";

export async function GET() {
  return NextResponse.json(await getHomePageData());
}
