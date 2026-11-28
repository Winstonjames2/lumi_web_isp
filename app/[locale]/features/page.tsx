import { getERPProducts } from "@/lib/api";
import { localizeERPProducts } from "@/lib/content";
import { FeaturesBrowser } from "@/components/features/features-browser";
import { getTranslations } from "next-intl/server";
import type { Language } from "@/lib/content";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isMyanmar = locale === "mm";

  const title = isMyanmar
    ? "ERP ထုတ်ကုန်များ — မြန်မာ SME အတွက် Logistics & Warehouse ဆော့ဖ်ဝဲ"
    : "ERP Products — Logistics, Warehouse & Fleet Software for Myanmar SMEs";
  const description = isMyanmar
    ? "Lumi Compass ERP ထုတ်ကုန်အားလုံးကို ရှာဖွေပါ — ကုန်ပို့ဆောင်ရေး၊ ဂိုဒေါင်စီမံခန့်ခွဲမှု၊ ယာဉ်ခြေရာခံ၊ စသည်။"
    : "Browse all Lumi Compass ERP products — logistics management, warehouse operations, fleet tracking, dispatch, inventory, and more for Myanmar businesses.";

  return buildPageMetadata({
    locale: locale as "en" | "mm",
    title,
    description,
    path: "/features",
  });
}

export default async function FeaturesPage({ params }: PageProps) {
  const { locale } = await params;
  const language = locale as Language;
  const t = await getTranslations("features");
  const products = localizeERPProducts(
    await getERPProducts(language),
    language,
  );

  const copy = {
    title: t("title"),
    body: t("body"),
  };

  return (
    <main className={`bg-paper ${language === "mm" ? "myanmar-text" : ""}`}>
      <section className="section-shell py-14">
        <FeaturesBrowser
          products={products}
          language={language}
          heroTitle={copy.title}
          heroBody={copy.body}
          labels={{
            searchPlaceholder: t("searchPlaceholder") || "Search ERP by name",
            filterAllLabel: t("allCategories") || "All categories",
            filterLabel: t("browseLabel") || "Browse all ERP products",
            noResults: t("noProductsFound") || "Not Found",
            details: t("exploreMore") || "Explore more",
            comingSoon: t("comingSoon") || "Coming soon...",
            badgeComingSoon: t("badgeComingSoon") || "Coming soon",
          }}
        />
      </section>
    </main>
  );
}
