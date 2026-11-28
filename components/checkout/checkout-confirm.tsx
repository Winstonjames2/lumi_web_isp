"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CreditCard, Loader2, LockKeyhole } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useToast } from "@/components/toast-provider";
import type { ERPProduct, ERPProductPlan } from "@/lib/api";
import { api, createSubscriptionRequest, type Subscription } from "@/lib/academic-api";
import { productDetailPricingHref } from "@/lib/product-checkout";
import { isTrialPlan, planNameWithTerm } from "@/lib/billing";

type CheckoutDetails = { product: ERPProduct; plan: ERPProductPlan; planPriceDisplay: string };

function subscriptionPath(id: number) {
  return `/portal/instances/${id}/subscription`;
}

export function PlanChangeCheckout({ subscriptionId, ...details }: CheckoutDetails & { subscriptionId: number }) {
  const t = useTranslations("planChange");
  const [subscription, setSubscription] = useState<Subscription>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api<Subscription>(`customer/subscriptions/${subscriptionId}`, { signal: controller.signal })
      .then(value => { if (!controller.signal.aborted) setSubscription(value); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [subscriptionId]);

  const unavailable = failed || (subscription && (subscription.status === "cancelled"
    || subscription.product_slug !== details.product.slug || subscription.plan === details.plan.id
    || isTrialPlan(details.plan.tier, details.plan.price)));
  if (subscription && !unavailable) return <CheckoutConfirm {...details} subscription={subscription} />;
  return (
    <main className="section-shell min-h-[50vh] py-12">
      <h1 className="text-3xl font-semibold text-ink">{t("checkoutTitle")}</h1>
      <p className="mt-3 text-ink/70" role={unavailable ? "alert" : "status"}>{t(unavailable ? "unavailable" : "loading")}</p>
      {unavailable && <Link className="mt-4 inline-block text-sm font-semibold text-lumi-blue" href="/portal/instances">{t("backToServices")}</Link>}
    </main>
  );
}

export function CheckoutConfirm({
  product,
  plan,
  planPriceDisplay,
  subscription,
}: CheckoutDetails & { subscription?: Subscription }) {
  const router = useRouter();
  const locale = useLocale() === "mm" ? "mm" : "en";
  const mm = locale === "mm";
  const t = useTranslations("notifications");
  const change = useTranslations("planChange");
  const showToast = useToast();
  const [pending, setPending] = useState(false);
  const trial = isTrialPlan(plan.tier, plan.price);
  const requestedPlan = planNameWithTerm(plan.tier, locale, plan.billing_cycle, trial);
  const pricePeriod = trial
    ? ""
    : plan.billing_cycle === "annual"
      ? mm ? "/ နှစ်စဉ်" : "/ year"
      : mm ? "/ လစဉ်" : "/ month";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = String(
      new FormData(event.currentTarget).get("message") || "",
    );
    setPending(true);
    try {
      await createSubscriptionRequest({ productPlanId: plan.id, message, subscription });
      showToast(subscription ? change("submitted") : t("subscriptionSubmitted"));
      router.push("/portal/requests");
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("subscriptionFailed"), "error");
      setPending(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-14rem)] bg-paper">
      <section className="section-shell py-8 sm:py-12">
        <Link
          href={subscription ? subscriptionPath(subscription.id) : productDetailPricingHref(product.slug)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink/70 transition-colors hover:text-lumi-blue"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {subscription ? change("backToSubscription") : mm ? "အစီအစဉ်များသို့ ပြန်သွားရန်" : "Back to plans"}
        </Link>
        <header className="mt-5 mb-7 sm:mt-7 sm:mb-9">
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {subscription ? change("checkoutTitle") : mm ? "ဝန်ဆောင်မှုကို တောင်းဆိုပါ" : "Request your subscription"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink/70">
            {subscription ? change("checkoutDescription") : mm
              ? "Lumi စီမံခန့်ခွဲသူက သင့်တောင်းဆိုမှုကို စစ်ဆေးပြီး ERP ဝန်ဆောင်မှု သတ်မှတ်ပေးပါမည်။"
              : "Lumi will review your request and assign an ERP service."}
          </p>
        </header>
        <form
          onSubmit={submit}
          className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-7"
        >
          <div className="min-w-0 overflow-hidden rounded-2xl border border-ink/10 bg-white">
            <section className="p-5 sm:p-7" aria-labelledby="payment-preview-title">
              <div className="flex items-center gap-2.5">
                <CreditCard className="size-5 text-ink/65" aria-hidden="true" />
                <h2 id="payment-preview-title" className="text-lg font-semibold tracking-tight text-ink">
                  {mm ? "ကတ်ဖြင့် ငွေပေးချေမှု နမူနာ" : "Card payment preview"}
                </h2>
              </div>
              <p id="payment-preview-note" className="mt-2 flex items-start gap-2 text-sm leading-6 text-ink/70">
                <LockKeyhole className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                {mm ? "ကတ်အချက်အလက်များကို နမူနာအဖြစ် ပြသထားပြီး ငွေကောက်ခံခြင်း မရှိပါ။" : "Card fields are for display only. No payment is collected."}
              </p>
              <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_12rem]">
                <fieldset disabled aria-describedby="payment-preview-note" className="grid min-w-0 gap-3 sm:grid-cols-2">
                  <legend className="sr-only">{mm ? "နမူနာကတ် အချက်အလက်များ" : "Example card details"}</legend>
                  <label className="block text-sm font-medium text-ink sm:col-span-2">
                    {mm ? "ကတ်ပေါ်ရှိ အမည်" : "Name on card"}
                    <input disabled className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-ink/10 bg-paper px-3 py-2.5 text-sm placeholder:text-ink/55" placeholder="Lumi Customer" />
                  </label>
                  <label className="block text-sm font-medium text-ink sm:col-span-2">
                    {mm ? "ကတ်နံပါတ်" : "Card number"}
                    <input disabled className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-ink/10 bg-paper px-3 py-2.5 text-sm tabular-nums placeholder:text-ink/55" placeholder="••••  ••••  ••••  4242" />
                  </label>
                  <label className="block text-sm font-medium text-ink">
                    {mm ? "သက်တမ်းကုန်ရက်" : "Expiry date"}
                    <input disabled className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-ink/10 bg-paper px-3 py-2.5 text-sm placeholder:text-ink/55" placeholder="MM / YY" />
                  </label>
                  <label className="block text-sm font-medium text-ink">
                    {mm ? "လုံခြုံရေးကုဒ် (CVC)" : "Security code (CVC)"}
                    <input disabled className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-ink/10 bg-paper px-3 py-2.5 text-sm placeholder:text-ink/55" placeholder="•••" />
                  </label>
                </fieldset>
                <div role="img" aria-label={mm ? "Visa နမူနာကတ်" : "Visa example card"} className="flex aspect-[1.62] w-48 flex-col justify-between rounded-xl bg-ink p-4 text-white">
                  <span className="self-end text-lg font-bold italic tracking-tight">VISA</span>
                  <div>
                    <span className="block text-sm font-medium tracking-wider tabular-nums">•••• 4242</span>
                    <span className="mt-1 block text-xs text-white/70">Lumi Customer</span>
                  </div>
                </div>
              </div>
            </section>
            <label className="block border-t border-ink/10 p-5 text-sm font-semibold text-ink sm:p-7">
              {mm ? "မှတ်ချက် (မဖြည့်လည်းရပါသည်)" : "Notes for Lumi (optional)"}
              <textarea
                className="field-control mt-2.5"
                name="message"
                rows={3}
                maxLength={2000}
              />
            </label>
          </div>
          <aside className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-7 lg:sticky lg:top-24" aria-labelledby="subscription-summary-title">
            <h2 id="subscription-summary-title" className="text-lg font-semibold tracking-tight text-ink">
              {mm ? "ဝန်ဆောင်မှု အကျဉ်းချုပ်" : "Subscription summary"}
            </h2>
            <div className="mt-4 border-y border-ink/10 py-4">
              <p className="font-semibold text-ink">{product.name}</p>
              <p className="mt-1 text-sm text-ink/70">{subscription ? subscription.workspace_label || subscription.instance_name : requestedPlan}</p>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              {subscription && <>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-ink/70">{change("currentPlan")}</dt><dd className="font-medium text-ink">{planNameWithTerm(subscription.plan_name, locale, subscription.billing_cycle, subscription.is_trial)}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-ink/70">{change("requestedPlan")}</dt><dd className="font-medium text-ink">{requestedPlan}</dd>
                </div>
              </>}
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-ink/70">{mm ? "အစီအစဉ်ဈေးနှုန်း" : "Plan price"}</dt>
                <dd className="font-medium tabular-nums text-ink">{planPriceDisplay} {pricePeriod}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink">{mm ? "ယနေ့ ပေးရန်" : "Due today"}</dt>
                <dd className="font-semibold tabular-nums text-ink">0 MMK</dd>
              </div>
            </dl>
            <button
              type="submit"
              disabled={pending}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-lumi-blue px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-wait disabled:opacity-60"
            >
              {pending
                ? mm
                  ? "တင်သွင်းနေပါသည်…"
                  : "Submitting…"
                : subscription ? change("submit") : mm
                  ? "တင်သွင်းရန်"
                  : "Submit request"}
              {pending
                ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                : <ArrowRight className="size-4" aria-hidden="true" />}
            </button>
          </aside>
        </form>
      </section>
    </main>
  );
}
