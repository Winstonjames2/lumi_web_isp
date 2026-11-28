import type { ERPProductPlan } from "@/lib/api";
import type { TranslationAccessor, RawCopyBlock, IconBlock } from "./types";
import type { LucideIcon } from "lucide-react";

export const neutralFormatterLocale = "en-US";

export function safeText(
  t: TranslationAccessor,
  key: string,
  defaultValue: string,
) {
  try {
    return t(key) || defaultValue;
  } catch {
    return defaultValue;
  }
}

export function safeRaw<T>(
  t: TranslationAccessor,
  key: string,
  defaultValue: T,
): T {
  try {
    const value = t.raw(key);
    return value === undefined || value === null ? defaultValue : (value as T);
  } catch {
    return defaultValue;
  }
}

export function withIcons<T extends RawCopyBlock>(
  items: T[],
  icons: LucideIcon[],
): IconBlock[] {
  return items.map((item, index) => ({
    icon: icons[index % icons.length],
    title: item.title || "",
    body: item.body || "",
  }));
}

export function parsePrice(raw?: string): number | null {
  if (!raw) return null;
  const value = Number.parseFloat(String(raw).replace(/,/g, "").trim());
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export type AnnualSavings = {
  percent: number;
  amountPerYear: number;
};

export function annualSavingsForPlan(
  plan: ERPProductPlan,
  plans: ERPProductPlan[],
): AnnualSavings | null {
  const tier = plan.tier.trim().toLowerCase();
  const alternatives = plans.filter(item => item.billing_cycle !== plan.billing_cycle && item.tier.trim().toLowerCase() === tier);
  if (alternatives.length !== 1) return null;
  const alternative = alternatives[0];
  const monthly = parsePrice(plan.billing_cycle === "monthly" ? plan.price : alternative.price);
  const annual = parsePrice(plan.billing_cycle === "annual" ? plan.price : alternative.price);
  if (monthly === null || annual === null || monthly * 12 <= annual) return null;
  const yearlyAtMonthly = monthly * 12;
  const amountPerYear = yearlyAtMonthly - annual;
  const percent = Math.round((amountPerYear / yearlyAtMonthly) * 100);
  if (percent <= 0 || amountPerYear <= 0) return null;
  return { percent, amountPerYear };
}

export function formatMoney(
  raw: string | undefined,
  locale: string,
  customLabel: string,
) {
  const amount = parsePrice(raw);
  if (amount === null) return customLabel;
  return new Intl.NumberFormat(
    locale === "mm" ? neutralFormatterLocale : locale,
    {
      currency: "MMK",
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
      style: "currency",
    },
  ).format(amount);
}
