import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Cog,
  FileText,
  Globe,
  Headset,
  Layers,
  PackageCheck,
  Route,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { getPartnerLogos, localizeERPProducts } from "@/lib/content";
import { fetchPublicContent } from "@/lib/public-content";
import { resolveIcon } from "@/lib/icon-map";
import { AnimatedBackground } from "@/components/animated-background";
import { InsightsCarousel } from "@/components/insights-carousel";
import { TrustedPartners } from "@/components/trusted-partners";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { ENQUIRY_EMAIL, SUPPORT_EMAIL } from "@/lib/contact";
import { buildPageMetadata, serializeJsonLd, SITE_URL, SITE_NAME } from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isMyanmar = locale === "mm";

  const title = isMyanmar
    ? "Lumi Compass - မြန်မာ SME စီးပွားရေး ERP ဆော့ဖ်ဝဲ"
    : "Lumi Compass - Myanmar ERP & Logistics Software for SME Businesses";
  const description = isMyanmar
    ? "Lumi Compass သည် မြန်မာ SME များအတွက် ထိပ်တန်း ERP ဆော့ဖ်ဝဲ ဖြစ်ပါသည်။ ကုန်ပို့ဆောင်ရေး၊ ဂိုဒေါင်၊ ယာဉ်ခြေရာခံ၊ ကုန်ပစ္စည်းစီမံခန့်ခွဲမှုများကို platform တစ်ခုတည်းမှ စီမံခန့်ခွဲပါ။"
    : "Lumi Compass is ERP software for Myanmar SMEs. Manage logistics, warehouse, inventory, fleet, dispatch, and daily business operations from one platform.";

  return buildPageMetadata({
    locale: locale as "en" | "mm",
    title,
    description,
  });
}

function HomeJsonLd({ locale }: { locale: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/lumi-logo.png`,
        description: "Enterprise ERP & logistics software platform built for Myanmar SMEs and modern businesses.",
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: "+95-9441499934",
            email: ENQUIRY_EMAIL,
            contactType: "sales",
            availableLanguage: ["English", "Burmese"],
          },
          {
            "@type": "ContactPoint",
            email: SUPPORT_EMAIL,
            contactType: "customer support",
            availableLanguage: ["English", "Burmese"],
          },
        ],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Yangon",
          addressCountry: "MM",
        },
        areaServed: "Myanmar",
      },
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: locale === "mm" ? "my" : "en",
      },
      {
        "@type": "SoftwareApplication",
        name: "Lumi Compass ERP",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: SITE_URL,
        image: `${SITE_URL}/Lumi%20Poster.png`,
        offers: {
          "@type": "Offer",
          category: "ERP Software",
          availability: "https://schema.org/InStock",
        },
        description:
          "Enterprise resource planning software for logistics, warehouse management, fleet tracking, and business operations in Myanmar.",
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />;
}
export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations("HomePage");
  const tNav = await getTranslations("nav");
  const publicContent = await fetchPublicContent(locale as any);

  const products = localizeERPProducts(publicContent.products, locale as any);
  const partners = getPartnerLogos();
  const insights = publicContent.insights; // Already sliced to 25 internally

  return (
    <main className={`overflow-x-hidden bg-white ${locale === "mm" ? "myanmar-text" : ""}`}>
      <HomeJsonLd locale={locale} />
      {/* ── Hero Section ── */}
      <section className="hero-gradient-band relative overflow-hidden border-b border-black/8 bg-[#f7f9fb]">
        <AnimatedBackground variant="hero" />
        <div className="pointer-events-none absolute -left-20 top-8 h-56 w-56 rounded-full bg-lumi-red/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-16 h-72 w-72 rounded-full bg-lumi-blue/10 blur-3xl" />
        <div className="section-shell relative z-10 grid max-w-full gap-10 py-14 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:py-10">
          <div className="min-w-0 fade-in-up">
            <h1
              className={`max-w-3xl break-words font-semibold text-ink ${locale === "mm" ? "text-3xl sm:text-4xl lg:text-5xl" : "text-4xl leading-tight sm:text-5xl lg:text-6xl"}`}
            >
              <span className="block">{t("title_1")}</span>
              <span className="block gradient-text">{t("title_2")}</span>
              <span className="block">{t("title_3")}</span>
              <span className="block">{t("title_4")}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/68">{t("body")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="btn-glow inline-flex max-w-full items-center justify-center gap-3 rounded-xl bg-lumi-red px-6 py-4 text-left text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue"
              >
                <span>
                  <span className="block">{t("primaryCta")}</span>
                  <span className="block text-xs font-medium text-white/78">{t("primaryNote")}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
              <Link
                href="/features"
                className="shimmer inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 bg-white px-6 py-4 text-sm font-semibold text-ink/75 transition-all duration-300 hover:-translate-y-0.5 border-lumi-red hover:border-lumi-red hover:text-lumi-red hover:shadow-soft"
              >
                {t("secondary")} <Layers className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative min-w-0 fade-in-up fade-in-up-delay-3">
            <div className="relative overflow-hidden rounded-3xl border border-black/8 bg-white/95 p-4 shadow-soft sm:p-5">
              <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-lumi-red/10 blur-2xl" />
              <div className="absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-lumi-blue/10 blur-2xl" />
              <div className="relative h-56 overflow-hidden rounded-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80"
                  alt="Team reviewing digital performance dashboards"
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 via-ink/60 to-transparent p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/78">{t("heroPanel.badge")}</p>
                  <h2 className="mt-1 max-w-lg text-2xl font-semibold text-white">{t("heroPanel.title")}</h2>
                </div>
              </div>

              <div className="relative mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-black/8 bg-[#f9fbff] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-lumi-red">
                    {t("heroPanel.cardOne.label")}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-ink">{t("heroPanel.cardOne.value")}</p>
                  <p className="mt-1 text-sm text-ink/64">{t("heroPanel.cardOne.body")}</p>
                </div>
                <div className="rounded-2xl border border-black/8 bg-[#f9fbff] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-lumi-red">
                    {t("heroPanel.cardTwo.label")}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-ink">{t("heroPanel.cardTwo.value")}</p>
                  <p className="mt-1 text-sm text-ink/64">{t("heroPanel.cardTwo.body")}</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-black/8 bg-white p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lumi-red/10 text-lumi-red">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">{t("heroPanel.noteTitle")}</p>
                    <p className="mt-1 text-sm leading-6 text-ink/64">{t("heroPanel.noteBody")}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why Choose Section ── */}
      <section className="section-shell py-20 relative">
        <div className="relative z-10">
          <div className="mb-12 max-w-3xl mx-auto text-center fade-in-up">
            <p className="text-sm font-semibold uppercase tracking-wider text-lumi-red">{t("whyTitle")}</p>
            <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">{t("whyBody")}</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <article className="group card-hover-lift glass-card glow-border rounded-2xl p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red transition-all duration-300 group-hover:bg-lumi-red group-hover:text-white group-hover:shadow-glow">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-ink">{t("whyChoose.security.title")}</h3>
              <p className="mt-3 text-sm leading-6 text-ink/64">{t("whyChoose.security.body")}</p>
            </article>
            <article className="group card-hover-lift glass-card glow-border rounded-2xl p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red transition-all duration-300 group-hover:bg-lumi-red group-hover:text-white group-hover:shadow-glow">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-ink">{t("whyChoose.modular.title")}</h3>
              <p className="mt-3 text-sm leading-6 text-ink/64">{t("whyChoose.modular.body")}</p>
            </article>
            <article className="group card-hover-lift glass-card glow-border rounded-2xl p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red transition-all duration-300 group-hover:bg-lumi-red group-hover:text-white group-hover:shadow-glow">
                <Globe className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-ink">{t("whyChoose.language.title")}</h3>
              <p className="mt-3 text-sm leading-6 text-ink/64">{t("whyChoose.language.body")}</p>
            </article>
            <article className="group card-hover-lift glass-card glow-border rounded-2xl p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red transition-all duration-300 group-hover:bg-lumi-red group-hover:text-white group-hover:shadow-glow">
                <Cog className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-ink">{t("whyChoose.customizable.title")}</h3>
              <p className="mt-3 text-sm leading-6 text-ink/64">{t("whyChoose.customizable.body")}</p>
            </article>
          </div>
        </div>
      </section>

      {/* What we do */}
      <section className="border-y border-black/8 bg-white text-ink">
        <div className="section-shell grid gap-10 py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="fade-in-up">
            <p className="text-sm font-semibold uppercase tracking-wider text-lumi-red">{t("whatWeDo.eyebrow")}</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">{t("whatWeDo.title")}</h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-ink/75">{t("whatWeDo.body")}</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-lumi-red/10 bg-[#f9fbff] p-4 glow-border">
                <p className="text-2xl font-semibold text-ink">{t("whatWeDo.stats.workflows.value")}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ink/65">
                  {t("whatWeDo.stats.workflows.label")}
                </p>
              </div>
              <div className="rounded-xl border border-lumi-red/10 bg-[#f9fbff] p-4 glow-border">
                <p className="text-2xl font-semibold text-ink">{t("whatWeDo.stats.languages.value")}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ink/65">
                  {t("whatWeDo.stats.languages.label")}
                </p>
              </div>
              <div className="rounded-xl border border-lumi-red/10 bg-[#f9fbff] p-4 glow-border">
                <p className="text-2xl font-semibold text-ink">{t("whatWeDo.stats.trial.value")}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ink/65">
                  {t("whatWeDo.stats.trial.label")}
                </p>
              </div>
            </div>
            <Link
              href="/about"
              className="btn-glow mt-8 inline-flex items-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow transition-all duration-200 hover:bg-lumi-blue"
            >
              {t("whatWeDo.cta")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 fade-in-up fade-in-up-delay-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="group rounded-2xl border border-black/8 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-lumi-red/40 hover:shadow-lg glow-border">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red group-hover:bg-lumi-red group-hover:text-white transition-colors duration-300">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">{t("whatWeDo.services.implementation.title")}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">{t("whatWeDo.services.implementation.body")}</p>
              </article>
              <article className="group rounded-2xl border border-black/8 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-lumi-red/40 hover:shadow-lg glow-border">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red group-hover:bg-lumi-red group-hover:text-white transition-colors duration-300">
                  <Route className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">{t("whatWeDo.services.workflow.title")}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">{t("whatWeDo.services.workflow.body")}</p>
              </article>
              <article className="group rounded-2xl border border-black/8 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-lumi-red/40 hover:shadow-lg glow-border">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red group-hover:bg-lumi-red group-hover:text-white transition-colors duration-300">
                  <UsersRound className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">{t("whatWeDo.services.portals.title")}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">{t("whatWeDo.services.portals.body")}</p>
              </article>
              <article className="group rounded-2xl border border-black/8 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-lumi-red/40 hover:shadow-lg glow-border">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red group-hover:bg-lumi-red group-hover:text-white transition-colors duration-300">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">{t("whatWeDo.services.reporting.title")}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">{t("whatWeDo.services.reporting.body")}</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* ERP Products */}
      <section className="section-shell py-20">
        <div className="mb-10 max-w-3xl fade-in-up">
          <p className="text-sm font-semibold uppercase tracking-wider text-lumi-red">{t("systems")}</p>
          <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">{t("systemsBody")}</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {products.map((product) => {
            const ProductIcon = resolveIcon(product.icon_key);
            return (
              <article
                key={product.slug}
                className="group card-hover-lift glow-border rounded-2xl border border-black/8 bg-white p-6 shadow-soft"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red">
                  <ProductIcon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-lumi-red">{product.category}</p>
                <h3 className="mt-3 text-xl font-semibold">{product.name}</h3>
                <p className="mt-4 min-h-24 text-sm leading-6 text-ink/65">{product.summary}</p>
                {product.is_ready ? (
                  <div className="mt-2 flex items-start justify-start border-t border-black/8 pt-4">
                    <Link
                      href={`/features/${product.slug}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-lumi-red/30 bg-lumi-red/10 px-4 py-2 text-sm font-semibold text-lumi-red transition-all duration-300 hover:border-lumi-red/50 hover:bg-lumi-red/20"
                    >
                      {t("labels.explore")} {product.name} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="mt-2 flex items-start justify-start border-t border-black/8 pt-4">
                    <div className="rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-500 transition-all duration-300 hover:border-orange-500/50 hover:bg-orange-500/15">
                      <p className="text-sm font-semibold text-orange-500">{t("labels.comingSoon")}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* ── Trusted Partners Marquee ── */}
      <section className="border-y border-black/8 bg-white py-8">
        <div className="section-shell">
          <p className="mb-6 text-center text-xl font-semibold uppercase tracking-wider text-black">{t("partners")}</p>
        </div>
        <TrustedPartners partners={partners} />
      </section>

      {/* ── Insights ── */}
      <section className="border-t border-black/8 bg-[#f7f9fb]">
        <div className="section-shell py-20">
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between fade-in-up">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-lumi-red">{t("insights")}</p>
              <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">{t("insightsSubtitle")}</h2>
            </div>
            <Link href="/blog" className="sap-link inline-flex items-center gap-2 text-sm text-nowrap">
              {tNav("blog")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <InsightsCarousel
            insights={insights}
            openLabel={t("insightCtas.open")}
            exploreLabel={t("insightCtas.explore")}
          />
        </div>
      </section>
    </main>
  );
}
