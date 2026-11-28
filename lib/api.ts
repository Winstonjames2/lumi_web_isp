import type { Language } from "./content";
import { translationFor } from "./academic-api";
import type { BillingCycle } from "./billing";
import { publicInsights, publicManuals, publicProducts } from "./supabase/catalogue";
import { isTipTapJsonBody, richTextBodyToPlainText } from "./tiptap/document";

export type LeadPayload = {
  name: string;
  company: string;
  email: string;
  phone?: string;
  preferred_language: Language;
  message: string;
  interest: string;
};

export type ERPProduct = {
  id?: number;
  name: string;
  slug: string;
  category: string;
  icon_key?: string;
  summary: string;
  monthly_price: string;
  billing_cycle: string;
  is_ready?: boolean;
  is_active: boolean;
  sort_order?: number;
  version?: number;
  tagline?: string;
  description?: string;
  plans?: ERPProductPlan[];
};

export type ERPProductPlan = {
  id?: number;
  tier: string;
  price: string;
  billing_cycle: BillingCycle;
  tenant_pricing?: "single_tenant" | "multi_tenant";
  included_tenants?: number;
  max_tenants?: number;
  additional_tenant_price_monthly?: string | null;
  additional_tenant_price_annual?: string | null;
  valid_from: string;
  valid_to?: string | null;
};

export const fallbackERPProducts: ERPProduct[] = [
  {
    id: 1,
    name: "Lumi Logistics ERP",
    slug: "logistics-erp",
    category: "Logistics",
    summary:
      "Receiving, inventory, dispatch, truck operations, documents, and management reporting for logistics teams.",
    monthly_price: "249.00",
    billing_cycle: "monthly",
    is_active: true,
  },
  {
    id: 2,
    name: "Lumi Warehouse Plus",
    slug: "warehouse-plus",
    category: "Warehouse",
    summary:
      "Multi-location stock control, movement review, holds, cycle counts, and customer inventory visibility.",
    monthly_price: "179.00",
    billing_cycle: "monthly",
    is_active: true,
  },
  {
    id: 3,
    name: "Lumi Fleet Tracking",
    slug: "fleet-tracking",
    category: "Fleet",
    summary:
      "Route status, assigned trucks, driver accountability, and customer-facing delivery updates.",
    monthly_price: "149.00",
    billing_cycle: "monthly",
    is_active: true,
  },
  {
    id: 4,
    name: "Lumi HR & Payroll",
    slug: "hr-payroll",
    category: "Human Resources",
    summary:
      "Comprehensive HR management, employee self-service, attendance tracking, and automated payroll processing.",
    monthly_price: "199.00",
    billing_cycle: "monthly",
    is_active: true,
  },
  {
    id: 5,
    name: "Lumi Financial Suite",
    slug: "financial-suite",
    category: "Finance",
    summary:
      "Complete accounting solution with general ledger, accounts payable/receivable, invoicing, and advanced financial reporting.",
    monthly_price: "299.00",
    billing_cycle: "monthly",
    is_active: true,
  },
];

export type Manual = {
  id: number;
  slug: string;
  language: Language;
  title: string;
  section: string;
  category: string;
  excerpt: string;
  body: string;
  sort_order: number;
  is_published: boolean;
  updated_at: string;
};

export type PublicInsightSummary = {
  slug: string;
  language?: Language;
  image: string;
  images?: string[];
  title: string;
  excerpt: string;
  tags: string[];
  readTime: string;
  body: string[];
  published_at?: string;
  updated_at?: string;
};

// The Commerce presentation expects catalogue and editorial view models.
// Translate the academic API records here so the page components can stay intact.
export async function getERPProducts(language: Language = "en") {
  try {
    const products = await publicProducts();
    return products.map((product): ERPProduct => {
      const text = translationFor(product.product_translations, language);
      const monthly = product.plans.find(plan => plan.billing_cycle === "monthly");
      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        category: product.category,
        icon_key: catalogueIcons.get(product.category.toLowerCase()),
        summary: text?.summary || "",
        monthly_price: monthly?.price || "",
        billing_cycle: monthly ? "monthly" : "annual",
        is_active: product.is_active,
        is_ready: true,
        tagline: text?.tagline,
        description: text?.description,
        plans: product.plans.map(plan => ({
          id: plan.id,
          tier: plan.name,
          price: plan.price,
          billing_cycle: plan.billing_cycle,
          valid_from: "",
        })),
      };
    });
  } catch {
    return fallbackERPProducts;
  }
}

const catalogueIcons = new Map([
  ["logistics", "truck"],
  ["warehouse", "warehouse"],
  ["fleet", "route"],
  ["human resources", "users"],
  ["finance", "finance"],
]);

function paragraphs(body: string) {
  if (isTipTapJsonBody(body)) return [body];
  return body.split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean);
}

export function estimateReadTimeFromBody(body: string[]) {
  const text = body.map(part => isTipTapJsonBody(part) ? richTextBodyToPlainText(part) : part).join(" ");
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 220)) + " min read";
}

export async function getManuals(language: Language): Promise<Manual[]> {
  return (await publicManuals().catch(() => [])).map((post): Manual => {
    const text = translationFor(post.content_translations, language);
    return {
      id: post.id, slug: post.slug, language,
      title: text?.title || "", excerpt: text?.excerpt || "", body: text?.body || "",
      section: post.product_record?.name || "", category: post.product_record?.category || "ERP", sort_order: 0,
      is_published: post.is_published, updated_at: post.published_at || "",
    };
  });
}

export async function getPublicInsights(language: Language, query = ""): Promise<PublicInsightSummary[]> {
  return (await publicInsights(query, language).catch(() => [])).map(post => {
    const text = translationFor(post.content_translations, language);
    const body = paragraphs(text?.body || "");
    return {
      slug: post.slug, language, image: post.image_url || "", title: text?.title || "",
      excerpt: text?.excerpt || "", tags: [], body,
      readTime: estimateReadTimeFromBody(body), published_at: post.published_at || undefined,
    };
  });
}

export async function getPublicInsightsPaginated(language: Language, page = 1, pageSize = 25) {
  const rows = await getPublicInsights(language);
  const end = page * pageSize;
  return { insights: rows.slice(end - pageSize, end), hasMore: end < rows.length };
}

export async function getPublicInsight(language: Language, slug: string) {
  return (await getPublicInsights(language)).find(insight => insight.slug === slug) ?? null;
}
