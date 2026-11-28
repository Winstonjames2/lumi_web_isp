import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const localeMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const locale = pathname.split("/")[1];
  if (pathname === "/" || routing.locales.some(value => value === locale)) {
    return localeMiddleware(request);
  }

  const destination = request.nextUrl.clone();
  destination.pathname = `/${routing.defaultLocale}/not-found`;
  const headers = new Headers(request.headers);
  headers.set("x-next-intl-locale", routing.defaultLocale);
  return NextResponse.rewrite(destination, { request: { headers } });
}

export const config = {
  matcher: ["/", "/(mm|en)/:path*", "/((?!api(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|.*\\..*).+)"],
};
