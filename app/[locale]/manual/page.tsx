import { Link } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { ArrowRight, BookOpenCheck, FolderOpen, Layers3 } from "lucide-react";
import { getManuals } from "@/lib/api";
import { AnimatedBackground } from "@/components/animated-background";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isMyanmar = locale === "mm";

  const title = isMyanmar
    ? "ERP လက်စွဲစာအုပ်များ — Lumi Compass အသုံးပြုသူ လမ်းညွှန်"
    : "ERP Manuals — Lumi Compass User Guides & Documentation";
  const description = isMyanmar
    ? "Lumi Compass ERP အတွက် အသုံးပြုပုံနှင့် စနစ်တပ်ဆင်ပုံ လမ်းညွှန်များကို မြန်မာနှင့် အင်္ဂလိပ်ဘာသာဖြင့် ဖတ်ရှုပါ။"
    : "Read Lumi Compass ERP user manuals and setup guides in English and Burmese.";

  return buildPageMetadata({
    locale: locale as "en" | "mm",
    title,
    description,
    path: "/manual",
  });
}

export default async function ManualPage({ params }: PageProps) {
  const { locale } = await params;
  const language = locale as "en" | "mm";
  const t = await getTranslations("manual");
  const manuals = await getManuals(language);
  const products = new Set(manuals.map((item) => item.section).filter(Boolean));
  const categories = new Set(
    manuals.map((item) => item.category).filter(Boolean),
  );

  return (
    <main className={`bg-paper ${language === "mm" ? "myanmar-text" : ""}`}>
      <section className="enterprise-band border-b border-black/8 relative overflow-hidden">
        <AnimatedBackground variant="subtle" />
        <div className="section-shell relative z-10 py-16 lg:py-20">
          <div className="flex max-w-4xl gap-4 fade-in-up">
            <BookOpenCheck className="mt-1 h-8 w-8 shrink-0 text-lumi-red" />
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-lumi-red">
                {t("eyebrow")}
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-ink sm:text-4xl lg:text-5xl">
                {t("title")}
              </h1>
              <p className="mt-4 text-lg leading-8 text-ink/70">{t("body")}</p>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-black/8 bg-white/90 p-4 shadow-soft">
              <p className="text-xs font-semibold uppercase tracking-wide text-lumi-red">
                {t("stats.products.label")}
              </p>
              <p className="mt-2 text-2xl font-semibold text-ink">
                {products.size || manuals.length}
              </p>
              <p className="mt-1 text-sm text-ink/65">
                {t("stats.products.body")}
              </p>
            </article>
            <article className="rounded-2xl border border-black/8 bg-white/90 p-4 shadow-soft">
              <p className="text-xs font-semibold uppercase tracking-wide text-lumi-red">
                {t("stats.guides.label")}
              </p>
              <p className="mt-2 text-2xl font-semibold text-ink">{manuals.length}</p>
              <p className="mt-1 text-sm text-ink/65">{t("stats.guides.body")}</p>
            </article>
            <article className="rounded-2xl border border-black/8 bg-white/90 p-4 shadow-soft">
              <p className="text-xs font-semibold uppercase tracking-wide text-lumi-red">
                {t("stats.support.label")}
              </p>
              <p className="mt-2 text-2xl font-semibold text-ink">
                {categories.size}
              </p>
              <p className="mt-1 text-sm text-ink/65">
                {t("stats.support.body")}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section-shell py-12">
        {manuals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/12 bg-white p-10 text-center shadow-soft">
            <BookOpenCheck className="mx-auto h-8 w-8 text-lumi-red/70" />
            <p className="mt-4 text-lg font-semibold text-ink">
              {t("noAvailable")}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {manuals.map((manual) => (
              <article
                key={`${manual.language}-${manual.slug}`}
                className="card-hover-lift glow-border rounded-2xl border border-black/8 bg-white p-5 shadow-soft"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-lumi-red">
                      <span className="inline-flex items-center gap-1">
                        <FolderOpen className="h-3.5 w-3.5" />
                        {manual.section}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Layers3 className="h-3.5 w-3.5" />
                        {manual.category}
                      </span>
                    </div>
                    <h2 className="mt-2 text-xl font-semibold text-ink">
                      {manual.title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-ink/68">
                      {manual.excerpt}
                    </p>
                  </div>
                  <Link
                    href={`/manual/${manual.slug}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-lumi-red transition-colors duration-200 hover:border-lumi-blue/30 hover:text-lumi-blue"
                  >
                    {t("openCollection")} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
