import { getERPProducts, getManuals, getPublicInsights } from "@/lib/api";
import type {
  ERPProduct,
  Manual,
  PublicInsightSummary,
} from "@/lib/api";
import type { Language } from "@/lib/content";

export type { ERPProduct, Manual, PublicInsightSummary };

export type PublicContent = {
  products: ERPProduct[];
  manuals: Manual[];
  insights: PublicInsightSummary[];
};

const PAGE_SIZE = 25;

export async function fetchPublicContent(
  locale: Language,
): Promise<PublicContent> {
  const [products, manuals, insights] = await Promise.all([
    getERPProducts(locale),
    getManuals(locale),
    getPublicInsights(locale),
  ]);

  return {
    products,
    manuals,
    insights: insights.slice(0, PAGE_SIZE),
  };
}
