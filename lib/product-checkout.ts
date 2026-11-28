import type { BillingCycle } from "./billing";

export const PRODUCT_PRICING_SECTION_ID = "product-pricing";

export type CheckoutBilling = BillingCycle;

export type CheckoutIntent = "new" | "extend" | "upgrade" | "plan_change";

export type CheckoutQuery = {
  slug: string;
  planId?: number;
  planTier?: string;
  billing?: CheckoutBilling;
  intent?: CheckoutIntent;
  subscriptionId?: number;
};

export function productDetailPricingHref(
  slug: string,
  options?: { planId?: number; billing?: CheckoutBilling },
): string {
  const params = new URLSearchParams();
  if (options?.planId != null) params.set("plan", String(options.planId));
  if (options?.billing) params.set("billing", options.billing);
  const qs = params.toString();
  const base = `/features/${slug}`;
  return qs ? `${base}?${qs}#${PRODUCT_PRICING_SECTION_ID}` : `${base}#${PRODUCT_PRICING_SECTION_ID}`;
}

export function buildCheckoutPath(query: CheckoutQuery): string {
  const params = new URLSearchParams();
  params.set("slug", query.slug);
  if (query.planId != null) params.set("planId", String(query.planId));
  if (query.planTier) params.set("tier", query.planTier.slice(0, 40));
  if (query.billing) params.set("billing", query.billing);
  if (query.intent) params.set("intent", query.intent);
  if (query.subscriptionId != null) params.set("subscriptionId", String(query.subscriptionId));
  return `/checkout?${params.toString()}`;
}

export function buildLoginReturnPath(returnPath: string): string {
  return `/login?returnUrl=${encodeURIComponent(returnPath)}`;
}
