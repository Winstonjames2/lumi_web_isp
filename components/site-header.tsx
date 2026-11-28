"use client";

import { useState } from "react";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Boxes, LogIn, Menu, X, Send } from "lucide-react";
import { LumiLogo } from "@/components/lumi-logo";
import { SearchDropdown } from "@/components/search-dropdown";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { useSession } from "@/lib/session-provider";

export function SiteHeader() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("nav");
  const tHeader = useTranslations("header");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const { accountShortName, userRole, isLoggedIn } = useSession();
  const lastScrollY = useRef(0);
  const aboutLabel = locale === "mm" ? "အကြောင်း" : "About";

  const nav = [
    { href: "/features", label: t("features"), isProducts: true },
    { href: "/blog", label: t("blog") },
    { href: "/manual", label: t("manual") },
    { href: "/about", label: aboutLabel },
  ];

  const normalizedPath =
    pathname.replace(new RegExp(`^/${locale}(?=/|$)`), "") || "/";
  const isPortalShell =
    normalizedPath === "/portal" ||
    normalizedPath.startsWith("/portal/") ||
    normalizedPath === "/admin" ||
    normalizedPath.startsWith("/admin/");
  const isActive = (href: string) =>
    normalizedPath === href ||
    (href !== "/" && normalizedPath.startsWith(`${href}/`));

  const loginHref = "/login";
  let actionHref = "/contact";
  if (isLoggedIn) {
    if (userRole === "admin") actionHref = "/admin";
    else actionHref = "/portal";
  }
  const actionLabel = isLoggedIn ? t("goToPortal") : t("contact");
  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;

      if (mobileOpen) {
        setIsHeaderVisible(true);
        lastScrollY.current = currentY;
        return;
      }

      if (currentY <= 20) {
        setIsHeaderVisible(true);
      } else if (currentY > lastScrollY.current + 6) {
        setIsHeaderVisible(false);
      } else if (currentY < lastScrollY.current - 6) {
        setIsHeaderVisible(true);
      }

      lastScrollY.current = currentY;
    };

    lastScrollY.current = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  if (isPortalShell) return null;

  return (
    <header
      className={`header-glass sticky top-0 z-40 border-b border-black/8 transition-transform duration-300 ${
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      } ${locale === "mm" ? "myanmar-text" : ""}`}
    >
      <div className="section-shell header-shell py-2 lg:py-3">
        <div className="flex min-h-16 items-center gap-2 lg:gap-4">
          <Link
            href="/"
            className="flex shrink-0 items-center"
            aria-label="Lumi Compass home"
          >
            <LumiLogo priority className="h-14 w-40 sm:w-40 lg:w-44" />
          </Link>

          <nav className="hidden min-w-0 flex-1 items-center gap-1 text-sm font-semibold text-ink/72 md:flex lg:justify-center">
            {nav.map((item) => {
              return (
                <Link
                  key={item.href}
                  href={item.href as any}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-2 transition-all duration-200 hover:bg-[#f3f6fa] hover:text-lumi-red lg:px-3 ${isActive(item.href) ? "bg-lumi-red/8 text-lumi-red" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto hidden min-w-0 items-center gap-2 md:flex">
            <div className="hidden min-w-0 lg:block lg:w-40 xl:w-52 2xl:w-60">
              <SearchDropdown />
            </div>

            <div className="flex shrink-0 rounded-lg border border-black/8 bg-[#f0f1f4] p-1 text-xs font-semibold">
              {["en", "mm"].map((item) => (
                <Link
                  key={item}
                  href={normalizedPath as any}
                  locale={item as any}
                  className={`rounded-md px-2.5 py-1 transition-all duration-200 ${locale === item ? "bg-lumi-red text-white shadow-sm" : "text-ink/65 hover:text-ink"}`}
                >
                  {item.toUpperCase()}
                </Link>
              ))}
            </div>

            {isLoggedIn ? (
              <span className="hidden h-7 w-px bg-black/10 lg:block" />
            ) : null}

            {!isLoggedIn ? (
              <Link
                href={loginHref as any}
                className="hidden shrink-0 items-center gap-2 rounded-xl border border-lumi-red/25 bg-white px-4 py-2 text-sm font-semibold text-lumi-red transition-all duration-200 hover:border-lumi-red hover:bg-lumi-red/8 lg:inline-flex"
              >
                <LogIn className="h-4 w-4" /> {t("secureLogin")}
              </Link>
            ) : null}

            <Link
              href={actionHref as any}
              className="hidden shrink-0 items-center gap-2 rounded-xl bg-lumi-red px-2 py-2 text-sm font-semibold text-white shadow-glow transition-all duration-200 hover:bg-lumi-blue lg:inline-flex btn-glow"
            >
              {isLoggedIn ? (
                <Boxes className="h-4 w-4" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {actionLabel}
            </Link>
          </div>

          <div className="ml-auto flex items-center gap-2 md:hidden">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-black/8 bg-white text-ink/75 transition-all duration-200 hover:border-lumi-red/35 hover:text-lumi-red"
              aria-label={
                mobileOpen ? tHeader("closeMenu") : tHeader("openMenu")
              }
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((value) => !value)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <div className="mt-2 hidden items-center gap-2 md:flex lg:hidden">
          <div className="min-w-0 flex-1">
            <SearchDropdown />
          </div>
          {!isLoggedIn ? (
            <Link
              href={loginHref as any}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-lumi-red/25 bg-white px-4 py-2 text-sm font-semibold text-lumi-red transition-all duration-200 hover:border-lumi-red hover:bg-lumi-red/8"
            >
              {t("secureLogin")}
            </Link>
          ) : null}
          <Link
            href={actionHref as any}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-lumi-red px-4 py-2 text-sm font-semibold text-white shadow-glow transition-all duration-200 hover:bg-lumi-blue btn-glow"
          >
            {isLoggedIn ? (
              <Boxes className="h-4 w-4" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {actionLabel}
          </Link>
        </div>

        <div
          className={`${mobileOpen ? "grid" : "hidden"} gap-3 border-t border-black/8 py-3 md:hidden`}
        >
          <div className="px-0">
            <SearchDropdown />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-black/8 bg-white px-3 py-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink/45">
              {tHeader("language")}
            </span>
            <div className="flex shrink-0 rounded-lg bg-[#f7f9fb] p-1 text-xs font-semibold">
              {["en", "mm"].map((item) => (
                <Link
                  key={item}
                  href={normalizedPath as any}
                  locale={item as any}
                  onClick={closeMobileMenu}
                  className={`rounded-md px-2.5 py-1 transition-all duration-200 ${locale === item ? "bg-lumi-red text-white shadow-sm" : "text-ink/65 hover:text-ink"}`}
                >
                  {item.toUpperCase()}
                </Link>
              ))}
            </div>
          </div>

          <nav className="grid gap-1 text-sm font-semibold text-ink/72">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className={`rounded-lg px-3 py-2.5 transition-all duration-200 hover:bg-[#f3f6fa] hover:text-lumi-red ${isActive("/") ? "bg-lumi-red/8 text-lumi-red" : ""}`}
            >
              {t("home")}
            </Link>
            <Link
              href="/features"
              onClick={closeMobileMenu}
              className={`rounded-lg px-3 py-2.5 transition-all duration-200 hover:bg-[#f3f6fa] hover:text-lumi-red ${isActive("/featuers") ? "bg-lumi-red/8 text-lumi-red" : ""}`}
            >
              {t("features")}
            </Link>

            {nav
              .filter((item) => !item.isProducts)
              .map((item) => (
                <Link
                  key={item.href}
                  href={item.href as any}
                  onClick={closeMobileMenu}
                  className={`rounded-lg px-3 py-2.5 transition-all duration-200 hover:bg-[#f3f6fa] hover:text-lumi-red ${isActive(item.href) ? "bg-lumi-red/8 text-lumi-red" : ""}`}
                >
                  {item.label}
                </Link>
              ))}
          </nav>
          {!isLoggedIn ? (
            <Link
              href={loginHref as any}
              onClick={closeMobileMenu}
              className="my-1 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 border border-lumi-red/25 bg-white px-4 py-2 text-sm font-semibold text-lumi-red transition-all duration-200 hover:border-lumi-red hover:bg-lumi-red/8 lg:inline-flex"
            >
              <LogIn className="h-4 w-4" /> {t("secureLogin")}
            </Link>
          ) : null}

          <div className="grid gap-2">
            <Link
              href={actionHref as any}
              onClick={closeMobileMenu}
              className="my-1 inline-flex items-center justify-center gap-2 rounded-xl bg-lumi-red px-3 py-2.5 text-sm font-semibold text-white shadow-glow transition-all duration-200 hover:bg-lumi btn-glow"
            >
              {isLoggedIn ? (
                <Boxes className="h-4 w-4" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {actionLabel}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
