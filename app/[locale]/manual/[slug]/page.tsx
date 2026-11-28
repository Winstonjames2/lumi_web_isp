import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  HelpCircle,
  MessageSquare,
  Clock,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { getManuals, getPublicInsight, estimateReadTimeFromBody, type Manual } from "@/lib/api";
import { getTranslations } from "next-intl/server";
import { EditorialBody } from "@/components/editorial-body";
import {
  buildPageMetadata,
  getLanguageTag,
  getLocalizedUrl,
  NO_INDEX_METADATA,
  serializeJsonLd,
  SITE_NAME,
} from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const manuals = await getManuals(locale as "en" | "mm");
  const manual = manuals.find((item) => item.slug === slug);

  if (!manual) {
    return {
      title: "Manual Not Found",
      ...NO_INDEX_METADATA,
    };
  }

  const path = `/manual/${slug}`;
  const metadata = buildPageMetadata({
    locale: manual.language,
    title: manual.title,
    description:
      manual.excerpt ||
      `${manual.title} — Lumi Compass ERP documentation and setup guide.`,
    path,
  });

  return {
    ...metadata,
    alternates: { canonical: getLocalizedUrl(manual.language, path) },
  };
}

function ManualJsonLd({ manual }: { manual: Manual }) {
  const url = getLocalizedUrl(manual.language, `/manual/${manual.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: manual.title,
        description: manual.excerpt,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        inLanguage: getLanguageTag(manual.language),
        ...(manual.updated_at ? { dateModified: manual.updated_at } : {}),
        publisher: { "@type": "Organization", name: SITE_NAME },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: getLocalizedUrl(manual.language) },
          { "@type": "ListItem", position: 2, name: "Manuals", item: getLocalizedUrl(manual.language, "/manual") },
          { "@type": "ListItem", position: 3, name: manual.title, item: url },
        ],
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />;
}

function formatDate(dateString: string, locale: string) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default async function ManualProductPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const t = await getTranslations("manualDetail");
  const manuals = await getManuals(locale as "en" | "mm");
  const manual = manuals.find((item) => item.slug === slug);

  if (!manual) {
    if (slug === "lumi-logistic-compass--lumi-logistic-compass-manual") {
      redirect(`/${locale}/manual`);
    }
    if (slug === "getting-started" && await getPublicInsight(locale as "en" | "mm", slug)) {
      redirect(`/${locale}/blog/${slug}`);
    }
    notFound();
  }

  const lastUpdated = formatDate(manual.updated_at, locale);
  const body = manual.body.trim();
  const readTime = body ? estimateReadTimeFromBody([body]) : "";

  return (
    <main
      className={`bg-[#f9fafc] min-h-screen pb-16 ${locale === "mm" ? "myanmar-text" : ""}`}
    >
      <ManualJsonLd manual={manual} />
      {/* Hero Section */}
      <section className="bg-white border-b border-black/8 pt-8 pb-8">
        <div className="section-shell">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center space-x-2 text-sm text-ink/60">
              <li>
                <Link
                  href="/manual"
                  className="flex items-center hover:text-lumi-blue transition-colors"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t("backToManuals")}
                </Link>
              </li>
              {manual.section && (
                <>
                  <li>
                    <ChevronRight className="h-4 w-4 text-ink/40" />
                  </li>
                  <li>
                    <span className="font-medium text-ink/80">
                      {manual.section}
                    </span>
                  </li>
                </>
              )}
              {manual.category && (
                <>
                  <li>
                    <ChevronRight className="h-4 w-4 text-ink/40" />
                  </li>
                  <li>
                    <span className="font-medium text-ink/80">
                      {manual.category}
                    </span>
                  </li>
                </>
              )}
            </ol>
          </nav>

          <div className="max-w-4xl">
            <h1 className="text-3xl font-bold text-ink sm:text-5xl leading-tight tracking-tight">
              {manual.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-ink/60">
              {lastUpdated && (
                <div className="flex items-center bg-black/5 px-3 py-1.5 rounded-full">
                  <Calendar className="mr-2 h-4 w-4 text-lumi-red" />
                  <span>{t("lastUpdated", { date: lastUpdated })}</span>
                </div>
              )}
              {readTime && (
                <div className="flex items-center bg-black/5 px-3 py-1.5 rounded-full">
                  <Clock className="mr-2 h-4 w-4 text-lumi-blue" />
                  <span>
                    {readTime} {t("readTime")}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-6 text-lg leading-8 text-ink/75">
              {manual.excerpt}
            </p>
          </div>
        </div>
      </section>

      {/* Two-Column Content Layout */}
      <section className="section-shell mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Content (Left Column) */}
          <article className="lg:col-span-9 self-start rounded-3xl border border-black/8 bg-white p-6 shadow-soft">
            <EditorialBody body={body || t("emptyBody")} />
          </article>

          {/* Sidebar (Right Column) */}
          <div className="lg:col-span-3 hidden lg:block">
            <div className="sticky top-24 space-y-6">
              {/* Support Card */}
              <div className="rounded-3xl bg-ink p-6 text-white shadow-soft">
                <div className="mb-4 inline-flex rounded-full bg-white/10 p-3">
                  <HelpCircle className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t("needHelp")}</h3>
                <p className="text-white/70 text-sm mb-6 leading-relaxed">
                  {t("supportBody")}
                </p>
                <div className="space-y-3">
                  <Link
                    href="/portal"
                    className="flex w-full items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-bold text-ink transition-transform hover:scale-[1.02]"
                  >
                    <MessageSquare className="mr-2 h-4 w-4" />
                    {t("openTicket")}
                  </Link>
                  <Link
                    href="/contact"
                    className="flex w-full items-center justify-center rounded-xl border border-white/20 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
                  >
                    {t("contactSupport")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
