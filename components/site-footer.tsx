"use client";
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { LumiLogo } from "@/components/lumi-logo";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { ENQUIRY_EMAIL } from "@/lib/contact";
import { useSession } from "@/lib/session-provider";

export function SiteFooter() {
  const locale = useLocale();
  const pathname = usePathname();
  const tNav = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const tFooter = useTranslations("footer");
  const { isLoggedIn } = useSession();
  const aboutLabel = locale === "mm" ? "အကြောင်း" : "About";

  const normalizedPath =
    pathname.replace(new RegExp(`^/${locale}(?=/|$)`), "") || "/";
  const isPortalShell =
    normalizedPath === "/portal" ||
    normalizedPath.startsWith("/portal/") ||
    normalizedPath === "/admin" ||
    normalizedPath.startsWith("/admin/") ||
    normalizedPath === "/staff" ||
    normalizedPath.startsWith("/staff/");

  if (isPortalShell) return null;

  return (
    <footer
      className={`border-t border-white/5 footer-gradient text-white ${locale === "mm" ? "myanmar-text" : ""}`}
    >
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="group flex h-12 w-12 items-center justify-center rounded-full border border-lumi-red/30 bg-lumi-red/10 text-lumi-red shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-lumi-red/50 hover:bg-lumi-red/20 hover:shadow-xl"
          aria-label={tFooter("scrollToTop")}
        >
          <ArrowUp className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </button>
      </div>
      <div className="section-shell grid gap-10 py-12 md:grid-cols-[1.35fr_0.7fr_0.7fr_0.9fr]">
        <div>
          <div className="flex justify-start">
            <LumiLogo className="h-16 w-40" />
          </div>
          <p className="mt-5 max-w-md text-sm leading-6 text-white/60">
            {tBrand("footer")}
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex bg-white rounded-lg bg-lumi/80 px-4 py-2.5 text-sm font-semibold text-lumi-red transition-all duration-200 hover:bg-white/80 hover:shadow-lg"
          >
            {tNav("contact")}
          </Link>
        </div>

        <div>
          <p className="font-semibold text-white">{tFooter("resources")}</p>
          <div className="mt-4 grid gap-3 text-sm text-white/55">
            <Link
              className="transition-colors duration-200 hover:text-white"
              href="/features"
            >
              {tFooter("products")}
            </Link>

            <Link
              className="transition-colors duration-200 hover:text-white"
              href="/about"
            >
              {aboutLabel}
            </Link>
            <Link
              className="transition-colors duration-200 hover:text-white"
              href="/blog"
            >
              {tNav("blog")}
            </Link>
            <Link
              className="transition-colors duration-200 hover:text-white"
              href="/manual"
            >
              {tNav("manual")}
            </Link>
            {!isLoggedIn ? (
              <Link
                className="transition-colors duration-200 hover:text-white"
                href="/portal"
              >
                {tNav("secureLogin")}
              </Link>
            ) : null}
          </div>
        </div>

        <div>
          <p className="font-semibold text-white">{tFooter("contact")}</p>
          <div className="mt-4 grid gap-3 text-sm text-white/55">
            <span className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4 text-lumi-red/70" />
              {"+95 9441499934, +60 174352181"}
            </span>
            <a
              className="inline-flex items-center gap-2 transition-colors duration-200 hover:text-white"
              href={`mailto:${ENQUIRY_EMAIL}`}
            >
              <Mail className="h-4 w-4 text-lumi-red/70" />
              {ENQUIRY_EMAIL}
            </a>
          </div>
        </div>
      </div>
      <div className="gradient-divider" />
      <div className="border-t border-white/5">
        <div className="section-shell flex flex-col gap-2 py-5 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <span>{tFooter("copyright")}</span>
          <span>{tFooter("tagline")}</span>
        </div>
      </div>
    </footer>
  );
}
