import { Link } from "@/i18n/routing";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { getPublicInsight, getPublicInsights, type PublicInsightSummary } from "@/lib/api";
import { InsightImage } from "@/components/insight-image";
import { InsightTags } from "@/components/insight-tags";
import { EditorialBody } from "@/components/editorial-body";
import {
  buildPageMetadata,
  getLanguageTag,
  getLocalizedUrl,
  NO_INDEX_METADATA,
  serializeJsonLd,
  SITE_NAME,
  toAbsoluteUrl,
} from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string; locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const insight = await getPublicInsight(locale as "en" | "mm", slug);

  if (!insight) {
    return {
      title: "Insight Not Found",
      ...NO_INDEX_METADATA,
    };
  }

  const insightLocale = insight.language ?? (locale as "en" | "mm");
  const path = `/blog/${slug}`;
  const metadata = buildPageMetadata({
    locale: insightLocale,
    title: insight.title,
    description:
      insight.excerpt ||
      `Read this ERP and business operations guide from ${SITE_NAME}.`,
    path,
    image: insight.image || undefined,
  });

  // A translated version is declared only when the CMS confirms it for this URL.
  return {
    ...metadata,
    alternates: { canonical: getLocalizedUrl(insightLocale, path) },
  };
}

function InsightJsonLd({
  insight,
  locale,
}: {
  insight: PublicInsightSummary;
  locale: "en" | "mm";
}) {
  const insightLocale = insight.language ?? locale;
  const url = getLocalizedUrl(insightLocale, `/blog/${insight.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: insight.title,
        description: insight.excerpt,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        url,
        inLanguage: getLanguageTag(insightLocale),
        ...(insight.image ? { image: [toAbsoluteUrl(insight.image)] } : {}),
        ...(insight.published_at ? { datePublished: insight.published_at } : {}),
        ...(insight.updated_at ? { dateModified: insight.updated_at } : {}),
        author: { "@type": "Organization", name: SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: getLocalizedUrl(insightLocale) },
          { "@type": "ListItem", position: 2, name: "Insights", item: getLocalizedUrl(insightLocale, "/blog") },
          { "@type": "ListItem", position: 3, name: insight.title, item: url },
        ],
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />;
}

export default async function InsightPage({ params }: PageProps) {
  const { slug, locale } = await params;
  const language = locale;
  const insight = await getPublicInsight(language as any, slug);
  const insights = await getPublicInsights(language as any);

  if (!insight) notFound();

  const currentIndex = insights.findIndex((item) => item.slug === slug);
  const nextInsight = insights[(currentIndex + 1) % insights.length];
  const galleryImages = (insight.images ?? []).filter(Boolean);

  return (
    <main className={`bg-paper ${language === "mm" ? "myanmar-text" : ""}`}>
      <InsightJsonLd insight={insight} locale={language as "en" | "mm"} />
      <article className="section-shell max-w-5xl py-16">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-lumi-red transition-colors duration-200 hover:text-lumi-blue">
          <ArrowLeft className="h-4 w-4" />
          {language === "mm" ? "ဆောင်းပါးများသို့ ပြန်ရန်" : "Back to insights"}
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_18rem]">
          <div className="rounded-2xl border border-black/8 bg-white p-7 shadow-soft sm:p-10 fade-in-up">
            <div className="relative h-56 overflow-hidden rounded-2xl sm:h-72">
              <InsightImage
                src={insight.image}
                alt={insight.title}
                fill
                priority
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="object-cover"
              />
            </div>

            {galleryImages.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {galleryImages.map((imageUrl, index) => (
                  <div key={`${imageUrl}-${index}`} className="relative h-44 overflow-hidden rounded-2xl">
                    <InsightImage
                      src={imageUrl}
                      alt={`${insight.title} image ${index + 1}`}
                      fill
                      sizes="(min-width: 768px) 30vw, 90vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}

            <InsightTags tags={insight.tags} className="mt-6" size="md" />
            <h1 className={`mt-4 font-semibold text-ink ${language === "mm" ? "text-3xl sm:text-4xl" : "text-4xl leading-tight sm:text-5xl"}`}>{insight.title}</h1>
            <p className="mt-5 text-lg leading-8 text-ink/65">{insight.excerpt}</p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#f7f9fb] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-ink/55">
              <Clock3 className="h-3.5 w-3.5" /> {insight.readTime}
            </div>

            <div className="gradient-divider my-8" />
            <EditorialBody body={insight.body} />
          </div>

          <aside className="h-fit rounded-2xl border border-black/8 bg-white p-5 shadow-soft fade-in-up fade-in-up-delay-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">
              {language === "mm" ? "ဆောင်းပါး ရွေးချယ်ဖတ်ရှုရန်" : "Insight selection"}
            </p>
            <div className="mt-4 space-y-2">
              {insights.map((item) => (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className={`block rounded-xl border px-3 py-2.5 text-sm transition-all duration-200 ${
                    item.slug === insight.slug
                      ? "border-lumi-red/30 bg-lumi-red/6 text-lumi-red"
                      : "border-black/8 text-ink/75 hover:border-lumi-red/25 hover:text-lumi-red"
                  }`}
                >
                  <p className="font-semibold">{item.title}</p>
                  {item.tags.length > 0 ? (
                    <p className="mt-1 text-xs uppercase tracking-wide text-ink/45">
                      {item.tags.join(" · ")}
                    </p>
                  ) : null}
                </Link>
              ))}
            </div>
          </aside>
        </div>

        {nextInsight ? (
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-black/8 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between fade-in-up fade-in-up-delay-2">
            <div>
              <p className="text-xs font-semibold uppercase text-ink/45">{language === "mm" ? "နောက်တစ်ပုဒ် ဖတ်ရန်" : "Continue reading"}</p>
              <h2 className="mt-2 font-semibold text-ink">{nextInsight.title}</h2>
            </div>
            <Link href={`/blog/${nextInsight.slug}`} className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-lumi-red px-4 py-2.5 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue">
              {language === "mm" ? "ဆောင်းပါးဖွင့်ရန်" : "Open insight"} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : null}
      </article>
    </main>
  );
}
