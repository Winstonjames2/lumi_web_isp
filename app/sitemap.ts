import type { MetadataRoute } from "next";
import {
  fallbackERPProducts,
  getERPProducts,
  getManuals,
  getPublicInsightsPaginated,
  type PublicInsightSummary,
} from "@/lib/api";
import { SITE_URL } from "@/lib/seo";
import type { Language } from "@/lib/content";

export const revalidate = 3600;

const locales = ["en", "mm"] as const;
const staticRoutes = ["", "/features", "/about", "/blog", "/contact", "/manual"];
const MAX_INSIGHT_PAGES = 100;

function toLastModified(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

async function getAllPublishedInsights(locale: Language) {
  const insights = new Map<string, PublicInsightSummary>();

  for (let page = 1; page <= MAX_INSIGHT_PAGES; page += 1) {
    const { insights: pageInsights, hasMore } = await getPublicInsightsPaginated(
      locale,
      page,
      100,
    );

    for (const insight of pageInsights) {
      if (insight.slug && (!insight.language || insight.language === locale)) {
        insights.set(insight.slug, insight);
      }
    }

    if (!hasMore || pageInsights.length === 0) break;
  }

  return [...insights.values()];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.flatMap((path) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
    })),
  );

  let products = fallbackERPProducts;
  try {
    products = await getERPProducts();
  } catch {
    // Keep essential product URLs discoverable if the public catalogue is unavailable.
  }

  const productEntries: MetadataRoute.Sitemap = products
    .filter((product) => product.slug && product.is_active && product.is_ready !== false)
    .flatMap((product) =>
      locales.map((locale) => ({
        url: `${SITE_URL}/${locale}/features/${product.slug}`,
      })),
    );

  const [insightsByLocale, manualsByLocale] = await Promise.all([
    Promise.all(
      locales.map(async (locale) => ({
        locale,
        insights: await getAllPublishedInsights(locale),
      })),
    ),
    Promise.all(
      locales.map(async (locale) => ({
        locale,
        manuals: await getManuals(locale),
      })),
    ),
  ]);

  const insightEntries: MetadataRoute.Sitemap = insightsByLocale.flatMap(
    ({ locale, insights }) =>
      insights.map((insight) => ({
        url: `${SITE_URL}/${locale}/blog/${insight.slug}`,
        lastModified: toLastModified(insight.updated_at ?? insight.published_at),
      })),
  );

  const manualEntries: MetadataRoute.Sitemap = manualsByLocale.flatMap(
    ({ locale, manuals }) =>
      manuals.map((manual) => ({
        url: `${SITE_URL}/${locale}/manual/${manual.slug}`,
        lastModified: toLastModified(manual.updated_at),
      })),
  );

  return [...staticEntries, ...productEntries, ...insightEntries, ...manualEntries];
}
