import { NextResponse } from "next/server";
import { getPublicInsights } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const language = searchParams.get("language") === "mm" ? "mm" : "en";
  const query = searchParams.get("q")?.trim() || "";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const results = await getPublicInsights(language, query);
  return NextResponse.json({ count: results.length, results: results.slice((page - 1) * 25, page * 25) });
}
