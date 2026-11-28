"use client";

import { useTranslations } from "next-intl";
import type { ERPProductPlan } from "@/lib/api";
import { PRODUCT_PRICING_SECTION_ID } from "@/lib/product-checkout";
import { isBillingCycle, isTrialPlan, type BillingCycle } from "@/lib/billing";
import { PricingPlanCta } from "./pricing-plan-cta";
import { Clock3, ShieldCheck, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionHeading } from "./section-heading";
import {
  annualSavingsForPlan,
  formatMoney,
  parsePrice,
  type AnnualSavings,
} from "../utils";
import type {
  ProductDetailDynamicData,
  ProductDetailStaticContent,
} from "../types";

type PricingCopy = ProductDetailStaticContent["pricing"];

function formatAmount(
  amount: number,
  locale: string,
  customLabel: string,
): string {
  return formatMoney(String(amount), locale, customLabel);
}

function PricingBillingToggle({
  billing,
  onChange,
  labels,
  maxSavingsPercent,
}: {
  billing: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
  labels: PricingCopy;
  maxSavingsPercent: number;
}) {
  const savingsHint =
    maxSavingsPercent > 0
      ? labels.saveUpTo.replace("{percent}", String(maxSavingsPercent))
      : null;

  return (
    <div
      className="mt-10 flex flex-col items-center gap-3"
      role="group"
      aria-label={`${labels.monthlyToggle} / ${labels.yearlyToggle}`}
    >
      <div className="inline-flex rounded-full border border-black/10 bg-white p-1 shadow-soft">
        <button
          type="button"
          onClick={() => onChange("monthly")}
          className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
            billing === "monthly"
              ? "bg-ink text-white shadow-md"
              : "text-ink/55 hover:text-ink"
          }`}
          aria-pressed={billing === "monthly"}
        >
          {labels.monthlyToggle}
        </button>
        <button
          type="button"
          onClick={() => onChange("annual")}
          className={`relative flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
            billing === "annual"
              ? "bg-ink text-white shadow-md"
              : "text-ink/55 hover:text-ink"
          }`}
          aria-pressed={billing === "annual"}
        >
          {labels.yearlyToggle}
          {savingsHint && billing !== "annual" ? (
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
              {savingsHint}
            </span>
          ) : null}
        </button>
      </div>
      {billing === "annual" && savingsHint ? (
        <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-700">
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden />
          {savingsHint}
        </p>
      ) : null}
    </div>
  );
}

function PlanPriceBlock({
  plan,
  savings,
  locale,
  labels,
  featured,
  onSelectAnnual,
}: {
  plan: ERPProductPlan;
  savings: AnnualSavings | null;
  locale: string;
  labels: PricingCopy;
  featured: boolean;
  onSelectAnnual?: () => void;
}) {
  const t = useTranslations("productDetail.pricing");
  const amount = parsePrice(plan.price);
  const isTrial = isTrialPlan(plan.tier, plan.price);

  if (amount === null) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-black/12 bg-[#f8fafc] px-5 py-8 text-center">
        <p className="text-2xl font-semibold text-ink">{labels.custom}</p>
        <p className="mt-2 text-sm text-ink/52">{labels.backendManaged}</p>
      </div>
    );
  }

  if (isTrial) {
    return (
      <div className="mt-6 rounded-xl border border-black/8 bg-[#f8fafc] px-5 py-6">
        <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
          <p className="text-4xl font-bold tabular-nums tracking-tight text-ink sm:text-[2.25rem]">
            {formatMoney("0", locale, labels.custom)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink/62 shadow-sm ring-1 ring-black/6">
            <Clock3 className="h-3.5 w-3.5 text-lumi-red" aria-hidden />
            {t("labels.access")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink/62 shadow-sm ring-1 ring-black/6">
            <ShieldCheck className="h-3.5 w-3.5 text-lumi-red" aria-hidden />
            {t("labels.approval")}
          </span>
        </div>
      </div>
    );
  }

  if (plan.billing_cycle === "annual") {
    return (
      <div
        className={`mt-6 rounded-2xl px-5 py-6 ${
          featured
            ? "border border-lumi-red/20 bg-gradient-to-br from-lumi-red/[0.06] to-white"
            : "border border-emerald-500/20 bg-gradient-to-br from-emerald-500/[0.05] to-white"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {savings ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3 w-3" aria-hidden />
              {labels.savePercent.replace("{percent}", String(savings.percent))}
            </span>
          ) : null}
          <span className="rounded-full bg-ink/6 px-2.5 py-1 text-xs font-semibold text-ink/55">
            {labels.yearlyToggle}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-1">
          <p className="text-4xl font-bold tabular-nums tracking-tight text-ink sm:text-[2.25rem]">
            {formatMoney(plan.price, locale, labels.custom)}
          </p>
        </div>

        <p className="mt-1 text-sm font-medium text-ink/58">
          {formatAmount(amount / 12, locale, labels.custom)} {labels.perMonthAnnual}
        </p>

        {savings ? (
          <p className="mt-3 text-sm font-semibold text-emerald-700">
            {labels.savePerYear.replace(
              "{amount}",
              formatAmount(savings.amountPerYear, locale, labels.custom),
            )}
          </p>
        ) : null}

      </div>
    );
  }

  return (
    <div className="mt-6 rounded-2xl border border-black/8 bg-[#f8fafc] px-5 py-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/42">
        {labels.monthlyBilling}
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-x-3 gap-y-1">
        <p className="text-4xl font-bold tabular-nums tracking-tight text-ink sm:text-[2.25rem]">
          {formatMoney(plan.price, locale, labels.custom)}
        </p>
      </div>
      <p className="mt-1 text-sm font-medium text-ink/58">
        {labels.perMonthMonthly}
      </p>
      {savings && onSelectAnnual ? (
        <button
          type="button"
          onClick={onSelectAnnual}
          className="mt-4 w-full rounded-xl bg-emerald-500/8 px-3 py-2.5 text-left text-xs font-medium leading-5 text-emerald-800 transition-colors hover:bg-emerald-500/14"
        >
          <span className="font-bold">
            {labels.saveUpTo.replace("{percent}", String(savings.percent))}
          </span>{" "}
          — {labels.yearlyToggle} →
        </button>
      ) : null}
    </div>
  );
}

export function DynamicPricingSection({
  product,
  pricing,
  startTrialLabel,
  locale,
}: {
  product: ProductDetailDynamicData;
  pricing: PricingCopy;
  startTrialLabel: string;
  locale: string;
}) {
  const visiblePlans = useMemo(() => {
    const plans = product.plans?.filter(
      (plan) => plan.price || plan.tier,
    );
    if (plans && plans.length > 0) return plans;
    return [
      {
        tier: "Starting",
        price: product.monthlyPrice,
        billing_cycle: isBillingCycle(product.billingCycle) ? product.billingCycle : "monthly",
        valid_from: "",
      } satisfies ERPProductPlan,
    ];
  }, [product.billingCycle, product.monthlyPrice, product.plans]);

  const savingsByPlan = useMemo(
    () => new Map(visiblePlans.map(plan => [plan, annualSavingsForPlan(plan, visiblePlans)])),
    [visiblePlans],
  );
  const maxSavingsPercent = Math.max(0, ...Array.from(savingsByPlan.values(), savings => savings?.percent ?? 0));

  const paidPlans = visiblePlans.filter(plan => parsePrice(plan.price) !== null && !isTrialPlan(plan.tier, plan.price));
  const hasAnnualOption = paidPlans.some(plan => plan.billing_cycle === "annual");
  const hasMonthlyOption = paidPlans.some(plan => plan.billing_cycle === "monthly");
  const [preferredBilling, setBilling] = useState<BillingCycle>("monthly");
  const billing = hasAnnualOption && (!hasMonthlyOption || preferredBilling === "annual") ? "annual" : "monthly";
  const selectedPlans = visiblePlans.filter(plan => !plan.id || isTrialPlan(plan.tier, plan.price) || plan.billing_cycle === billing);

  return (
    <section
      id={PRODUCT_PRICING_SECTION_ID}
      className="relative scroll-mt-24 overflow-hidden border-t border-black/6 bg-[linear-gradient(180deg,#f4f7fb_0%,#ffffff_55%)]"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(15,23,42,0.07) 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-lumi-red/[0.06] to-transparent" />

      <div className="section-shell relative py-16 lg:py-20">
        <SectionHeading
          eyebrow={pricing.eyebrow}
          title={pricing.title}
          body={pricing.body}
          align="center"
        />

        {hasAnnualOption && hasMonthlyOption ? (
          <PricingBillingToggle
            billing={billing}
            onChange={setBilling}
            labels={pricing}
            maxSavingsPercent={maxSavingsPercent}
          />
        ) : null}

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {selectedPlans.map((plan, index) => {
            const featured = index === Math.min(1, selectedPlans.length - 1);

            const cardClasses = `relative flex flex-col rounded-2xl border bg-white p-6 shadow-soft transition-shadow hover:shadow-md ${featured ? "border-lumi-red/35" : "border-black/10"}`;

            return (
              <article key={plan.id ?? plan.tier} className={cardClasses}>
                <div className="text-center lg:text-left">
                  <h3 className="text-xl font-semibold capitalize text-ink">
                    {plan.tier}
                  </h3>
                </div>

                <PlanPriceBlock
                  plan={plan}
                  savings={savingsByPlan.get(plan) ?? null}
                  locale={locale}
                  labels={pricing}
                  featured={featured}
                  onSelectAnnual={
                    hasAnnualOption ? () => setBilling("annual") : undefined
                  }
                />

                <PricingPlanCta
                  productSlug={product.slug}
                  plan={plan}
                  label={startTrialLabel}
                  featured={featured}
                />
              </article>
            );
          })}
        </div>

        <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-5 text-ink/45">
          {pricing.footnote}
        </p>
      </div>
    </section>
  );
}
