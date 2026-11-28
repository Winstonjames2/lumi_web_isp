import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductDetailLayout } from "@/components/product-detail/product-detail-layout";
import { IndustryProductPage } from "@/components/product-detail/industry-product-page";
import type { ProductDetailDynamicData } from "@/components/product-detail/types";
import { createLogisticsProductDetailContent } from "@/components/product-detail/products/logistics/logistics-content";
import { LogisticsHeroIllustration } from "@/components/product-detail/products/logistics/logistics-hero-illustration";
import {
  getERPProducts,
  type ERPProduct,
} from "@/lib/api";
import { localizeERPProducts, type Language } from "@/lib/content";
import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/seo";
import "../../../product-pages.css";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

function toDynamicProduct(product: ERPProduct): ProductDetailDynamicData {
  return {
    name: product.name,
    slug: product.slug,
    category: product.category,
    iconKey: product.icon_key,
    monthlyPrice: product.monthly_price,
    billingCycle: product.billing_cycle,
    tagline: product.tagline,
    summary: product.summary,
    description: product.description,
    sortOrder: product.sort_order ?? 0,
    version: product.version ?? 1,
    plans: product.plans,
  };
}

export async function generateStaticParams() {
  const products = await getERPProducts();
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const language = locale as Language;
  const products = localizeERPProducts(
    await getERPProducts(language),
    language,
  );
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const productName = product.name;
  const summary = product.summary;

  const title = `${productName} — Lumi Compass ERP`;
  const description =
    summary ||
    `${productName} by Lumi Compass — ERP software for businesses in Myanmar.`;

  return buildPageMetadata({
    locale: locale as "en" | "mm",
    title,
    description,
    path: `/features/${slug}`,
  });
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const language = locale as Language;
  const productDetailTranslations = await getTranslations("productDetail");
  const products = localizeERPProducts(
    await getERPProducts(language),
    language,
  );
  const product = products.find((item) => item.slug === slug);

  if (!product || product.is_ready === false) notFound();

  const content = createLogisticsProductDetailContent(
    productDetailTranslations,
  );
  const dynamic = toDynamicProduct(product);

  if (product.slug !== "lumi-logistic-compass" && product.slug !== "logistics-erp") {
    return <IndustryProductPage product={dynamic} locale={language} pricing={content.pricing} />;
  }

  return (
    <ProductDetailLayout
      locale={locale}
      product={dynamic}
      content={content}
      illustration={<LogisticsHeroIllustration content={content.heroVisual} />}
    />
  );
}
