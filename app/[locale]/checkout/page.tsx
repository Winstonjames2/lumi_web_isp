import { notFound } from "next/navigation";
import { CheckoutConfirm, PlanChangeCheckout } from "@/components/checkout/checkout-confirm";
import { CheckoutAuthGate } from "@/components/checkout/checkout-auth-gate";
import { getERPProducts } from "@/lib/api";
import { isBillingCycle } from "@/lib/billing";
import { localizeERPProducts, type Language } from "@/lib/content";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    slug?: string | string[];
    planId?: string | string[];
    tier?: string | string[];
    billing?: string | string[];
    intent?: string | string[];
    subscriptionId?: string | string[];
  }>;
};

function formatMmk(amount: number, locale: string): string {
  return new Intl.NumberFormat(locale === "mm" ? "en-US" : locale, {
    style: "currency",
    currency: "MMK",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export default async function CheckoutPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const query = await searchParams;
  const slug = typeof query.slug === "string" ? query.slug.trim() : "";
  if (!slug) notFound();
  const planChange = query.intent === "plan_change";
  const subscriptionId = typeof query.subscriptionId === "string" && /^[1-9]\d{0,9}$/.test(query.subscriptionId)
    ? Number(query.subscriptionId) : null;
  if (planChange && (!subscriptionId || subscriptionId > 2147483647 || !query.planId)) notFound();
  if (!planChange && query.subscriptionId !== undefined) notFound();

  const language = locale as Language;
  const products = localizeERPProducts(await getERPProducts(language), language);
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();

  if (query.billing !== undefined && !isBillingCycle(query.billing)) notFound();
  if (query.tier !== undefined && typeof query.tier !== "string") notFound();
  const plans = product.plans?.filter(item => item.id && (query.billing === undefined || item.billing_cycle === query.billing)) ?? [];
  const tier = typeof query.tier === "string" ? query.tier.trim().toLowerCase() : undefined;
  const matching = plans.filter(item => tier === undefined || item.tier.trim().toLowerCase() === tier);
  const plan = query.planId !== undefined
    ? plans.find(item => typeof query.planId === "string" && item.id === Number(query.planId))
    : matching.length === 1 || (tier === undefined && query.billing === undefined) ? matching[0] : undefined;
  if (!plan?.id || !isBillingCycle(plan.billing_cycle)) notFound();
  const price = Number(plan.price);
  const checkout = { product, plan, planPriceDisplay: formatMmk(price, locale) };
  return (
    <Suspense fallback={null}>
      <CheckoutAuthGate>
        {planChange && subscriptionId
          ? <PlanChangeCheckout key={subscriptionId} {...checkout} subscriptionId={subscriptionId} />
          : <CheckoutConfirm {...checkout} />}
      </CheckoutAuthGate>
    </Suspense>
  );
}
