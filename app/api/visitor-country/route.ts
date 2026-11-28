import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function countryCode(value: string | null) {
  const code = value?.trim().toUpperCase();
  return code && /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : null;
}

export function GET(request: NextRequest) {
  const country =
    countryCode(request.headers.get("cf-ipcountry")) ||
    countryCode(request.headers.get("x-vercel-ip-country"));

  return NextResponse.json(
    { isMyanmar: country ? country === "MM" : null },
    {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        Vary: "CF-IPCountry, X-Vercel-IP-Country",
      },
    },
  );
}
