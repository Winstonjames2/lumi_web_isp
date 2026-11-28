import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { fetchPublicContent } from "@/lib/public-content";
import type { Language } from "@/lib/content";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const locale = (searchParams.get("locale") ?? "en") as Language;

  try {
    const data = await fetchPublicContent(locale);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error(
      "[/api/content/public] Failed to fetch public content:",
      error,
    );
    return NextResponse.json(
      { products: [], manuals: [], insights: [] },
      { status: 500 },
    );
  }
}
