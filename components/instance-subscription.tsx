"use client";

import { CalendarDays, RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter, Link } from "@/i18n/routing";
import { useEffect, useState, type FormEvent } from "react";
import { api, displayDate, money, send, subscriptionStatus, type Product, type RequestItem, type Subscription } from "@/lib/academic-api";
import { statusLabel } from "@/lib/academic-i18n";
import { buildCheckoutPath } from "@/lib/product-checkout";
import { isBillingCycle, isTrialPlan, planNameWithTerm, planTermLabel } from "@/lib/billing";
import { useLumi } from "./academic-workspace";

export function InstanceSubscription({ subscription, pendingPlanChange, onSaved, onTransition }: {
  subscription: Subscription;
  pendingPlanChange?: RequestItem;
  onSaved: () => Promise<void>;
  onTransition: (subscription: Subscription, action: string) => Promise<void>;
}) {
  const { locale, t, busy, run } = useLumi();
  const change = useTranslations("planChange");
  const router = useRouter();
  const mm = locale === "mm";
  const [catalogue, setCatalogue] = useState<Product[]>();
  const [catalogueError, setCatalogueError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const status = subscriptionStatus(subscription);
  const cancelled = status === "cancelled";
  const plans = catalogue?.find(product => product.slug === subscription.product_slug)?.plans ?? [];
  const availablePlans = plans.filter(plan => plan.id !== subscription.plan &&
    isBillingCycle(plan.billing_cycle) && !isTrialPlan(plan.name, plan.price));
  const currentPlan = plans.find(plan => plan.id === subscription.plan);
  const cycle = currentPlan?.billing_cycle ?? subscription.billing_cycle;
  const trial = currentPlan ? isTrialPlan(currentPlan.name, currentPlan.price) : subscription.is_trial;
  const termLabel = planTermLabel(locale, cycle, trial);
  const year = cycle === "annual";
  const periods = year ? [12, 24, 36] : Array.from({ length: 12 }, (_, index) => index + 1);
  const canExtend = Boolean(currentPlan && isBillingCycle(cycle) && !trial);

  useEffect(() => {
    if (cancelled) return;
    const controller = new AbortController();
    api<Product[]>("public/products", { signal: controller.signal })
      .then(setCatalogue)
      .catch(() => { if (!controller.signal.aborted) setCatalogueError(true); });
    return () => controller.abort();
  }, [attempt, cancelled]);

  function startCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedId = Number(new FormData(event.currentTarget).get("plan"));
    const selected = availablePlans.find(plan => plan.id === selectedId);
    if (pendingPlanChange || !selected) return;
    router.push(buildCheckoutPath({ slug: subscription.product_slug, planId: selected.id, billing: selected.billing_cycle,
      intent: "plan_change", subscriptionId: subscription.id }));
  }

  async function extend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const months = Number(new FormData(form).get("months"));
    if (!months) return;
    const saved = await run(async () => {
      await send(`customer/subscriptions/${subscription.id}/term`, {
        months, expected_plan: subscription.plan, expected_end_date: subscription.end_date,
      }, "PATCH");
      await onSaved();
    }, mm ? "သက်တမ်း တိုးပြီးပါပြီ။" : "Subscription extended successfully.");
    if (saved) form.reset();
  }

  return (
    <section className="term-panel" aria-label={mm ? "အစီအစဉ် သက်တမ်း" : "Subscription term"}>
      <div className="term-heading">
        <div>
          <p>{mm ? "လက်ရှိ အစီအစဉ်" : "Current plan"}</p>
          <h2>{currentPlan?.name ?? subscription.plan_name}</h2>
          <p>{money(currentPlan?.price ?? subscription.price)} · {termLabel ?? (mm ? "ငွေပေးချေမှု ကာလ မရရှိပါ" : "Billing period unavailable")}</p>
        </div>
        <span className={`status status-${status}`}>{statusLabel(locale, status)}</span>
      </div>
      <dl className="term-dates">
        <div><dt>{mm ? "စတင်ရက်" : "Start date"}</dt><dd><time dateTime={subscription.start_date}>{displayDate(subscription.start_date, locale)}</time></dd></div>
        <div><dt>{mm ? "နောက်ဆုံး အသုံးပြုနိုင်သည့်ရက်" : "Last day of access"}</dt><dd>{subscription.end_date
          ? <time dateTime={subscription.end_date}>{displayDate(subscription.end_date, locale)}</time> : "—"}</dd></div>
      </dl>

      {!cancelled && (
        <>
          <div className="term-options">
            {catalogueError ? (
              <p role="alert" className="inline-error">{mm ? "အစီအစဉ်များကို ဖွင့်၍မရပါ။" : "Unable to load plan options."}
                <button type="button" onClick={() => { setCatalogueError(false); setAttempt(value => value + 1); }}>
                  {mm ? "ပြန်စမ်းရန်" : "Retry"}
                </button>
              </p>
            ) : !catalogue ? <div className="term-options-skeleton" role="status" aria-label={t("loading")}><span className="skeleton-block" /><span className="skeleton-block" /></div> : (
              <>
                <form onSubmit={startCheckout}>
                  <fieldset disabled={busy}>
                    <RotateCw size={20} aria-hidden="true" />
                    <h3>{mm ? "အစီအစဉ် ပြောင်းရန်" : "Change plan"}</h3>
                    <p>{pendingPlanChange ? change("pending", {
                      plan: planNameWithTerm(pendingPlanChange.plan_name, locale, pendingPlanChange.billing_cycle, pendingPlanChange.is_trial),
                    }) : availablePlans.length
                      ? change("choose")
                      : mm ? "ဤဝန်ဆောင်မှုအတွက် အခြားအစီအစဉ် မရှိသေးပါ။" : "There are no other available plans for this instance."}</p>
                    {pendingPlanChange ? <Link className="text-link" href="/portal/requests">{change("viewRequests")}</Link> : !!availablePlans.length && (
                      <>
                        <label className="field"><span>{mm ? "အစီအစဉ်အသစ်" : "New plan"}</span>
                          <select name="plan" defaultValue="" required>
                            <option value="" disabled>{mm ? "အစီအစဉ် ရွေးပါ" : "Select a plan"}</option>
                            {availablePlans.map(plan => <option key={plan.id} value={plan.id}>{planNameWithTerm(plan.name, locale, plan.billing_cycle)} · {money(plan.price)}</option>)}
                          </select>
                        </label>
                        <button className="button">{change("continue")}</button>
                      </>
                    )}
                  </fieldset>
                </form>
                <form onSubmit={extend}>
                  <fieldset disabled={busy || !canExtend || !subscription.end_date}>
                    <CalendarDays size={20} aria-hidden="true" />
                    <h3>{mm ? "သက်တမ်း တိုးရန်" : "Extend subscription"}</h3>
                    <p>{trial
                      ? mm ? "ဆက်သုံးရန် ပုံမှန်အစီအစဉ် တစ်ခုကို ရွေးပါ။" : "Choose a regular plan to continue after the trial."
                      : !canExtend
                        ? mm ? "သက်တမ်းတိုးရန် ရရှိနိုင်သော အစီအစဉ် တစ်ခုကို ရွေးပါ။" : "Choose an available plan before extending."
                        : status === "expired"
                          ? mm ? "သက်တမ်းအသစ်ကို ယနေ့မှ စတင်တွက်ပါမည်။" : "Your extension starts today."
                          : mm ? "လက်ရှိ ပြီးဆုံးရက် နောက်တစ်ရက်မှ စတင် တိုးပေးပါမည်။" : "Add time starting the day after your current end date."}</p>
                    {canExtend && (
                      <>
                        <label className="field"><span>{mm ? "တိုးမည့်ကာလ" : "Extension period"}</span>
                          <select key={cycle} name="months" defaultValue={year ? 12 : 1}>
                            {periods.map(months => <option key={months} value={months}>{year
                              ? `${months / 12} ${mm ? "နှစ်" : months === 12 ? "year" : "years"}`
                              : `${months} ${mm ? "လ" : months === 1 ? "month" : "months"}`}</option>)}
                          </select>
                        </label>
                        <button className="button secondary">{mm ? "သက်တမ်း တိုးရန်" : "Extend subscription"}</button>
                      </>
                    )}
                  </fieldset>
                </form>
              </>
            )}
          </div>
          <div className="term-footer actions">
            {subscription.status === "active" && status !== "expired" && <button className="button secondary small" disabled={busy} onClick={() => void onTransition(subscription, "pause")}>{t("pause")}</button>}
            {subscription.status === "paused" && status !== "expired" && <button className="button secondary small" disabled={busy} onClick={() => void onTransition(subscription, "resume")}>{t("resume")}</button>}
            <button className="text-button danger" disabled={busy} onClick={() => void onTransition(subscription, "cancel")}>{t("cancel")}</button>
          </div>
        </>
      )}
    </section>
  );
}
