import type { Language } from "./supabase/database.types";

export type BillingCycle = "monthly" | "annual";

export function isBillingCycle(value: unknown): value is BillingCycle {
  return value === "monthly" || value === "annual";
}

export function isTrialPlan(name: string, price: string | number) {
  return Number(price) === 0 && /trial/i.test(name);
}

export function billingCycleLabel(locale: Language, cycle: BillingCycle) {
  return cycle === "annual" ? (locale === "mm" ? "နှစ်စဉ်" : "Yearly") : (locale === "mm" ? "လစဉ်" : "Monthly");
}

export function planTermLabel(locale: Language, cycle: unknown, trial: boolean) {
  if (trial) return locale === "mm" ? "ရက် ၆၀" : "60 days";
  return isBillingCycle(cycle) ? billingCycleLabel(locale, cycle) : null;
}

export function planNameWithTerm(name: string, locale: Language, cycle: unknown, trial = false) {
  const term = planTermLabel(locale, cycle, trial);
  return term ? `${name} · ${term}` : name;
}
