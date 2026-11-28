"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter, Link } from "@/i18n/routing";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import type { ERPProductPlan } from "@/lib/api";
import { createSubscriptionRequest } from "@/lib/academic-api";
import { fetchAuthSession } from "@/lib/auth-client";
import { isTrialPlan } from "@/lib/billing";
import {
  buildLoginReturnPath,
  productDetailPricingHref,
  buildCheckoutPath,
} from "@/lib/product-checkout";

export function PricingPlanCta({
  productSlug,
  plan,
  label,
  featured,
}: {
  productSlug: string;
  plan: ERPProductPlan;
  label: string;
  featured: boolean;
}) {
  const router = useRouter();
  const t = useTranslations("productDetail.demoRequest");
  const notifications = useTranslations("notifications");
  const showToast = useToast();
  const [pending, setPending] = useState(false);
  const isTrial = isTrialPlan(plan.tier, plan.price);

  async function handleClick() {
    setPending(true);
    const returnPath = productDetailPricingHref(productSlug, {
      planId: plan.id,
      billing: plan.billing_cycle,
    });
    try {
      const session = await fetchAuthSession();
      if (!session.authenticated) {
        router.push(buildLoginReturnPath(returnPath) as any);
        return;
      }
      await createSubscriptionRequest({
        productPlanId: plan.id,
        message: t("requestMessage", { plan: plan.tier }),
      });
      showToast(notifications("subscriptionSubmitted"));
    } catch (error) {
      let msg = error instanceof Error ? error.message : t("error");
      if (msg.startsWith("detail: ")) {
        msg = msg.replace("detail: ", "");
      }
      showToast(msg.startsWith("error_") ? t(msg as any) : msg, "error");
    } finally {
      setPending(false);
    }
  }

  if (!isTrial) {
    const checkoutHref = buildCheckoutPath({
      slug: productSlug,
      planId: plan.id,
      planTier: plan.tier,
      billing: plan.billing_cycle,
    });
    return (
      <div className="mt-8 space-y-3">
        <Link
          href={checkoutHref as any}
          className={`inline-flex capitalize min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
            featured
              ? "bg-lumi-red text-white shadow-glow hover:bg-lumi-blue hover:shadow-lg"
              : "border border-black/30 bg-white text-ink hover:border-lumi-red hover:text-lumi-red"
          }`}
        >
          {t("getPlan", {
            plan: plan.tier,
          })}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-3">
      <div
        className={`rounded-2xl border px-4 py-3 ${
          featured
            ? "border-lumi-red/18 bg-lumi-red/[0.04]"
            : "border-black/8 bg-[#f8fafc]"
        }`}
      >
        <p className="text-sm leading-6 text-ink/62">
          <CircleAlert className="text-lumi-red inline-block h-4 w-4 shrink-0 mr-1.5" />
          {t("description")}
        </p>
      </div>

      <button
        type="button"
        disabled={pending}
        onClick={() => void handleClick()}
        className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all disabled:opacity-70 ${
          featured
            ? "bg-lumi-red text-white shadow-glow hover:bg-lumi-blue hover:shadow-lg"
              : "border border-black/20 bg-white text-ink hover:border-lumi-red hover:text-lumi-red"
        }`}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : null}
        {pending ? t("submitting") : label}
      </button>

    </div>
  );
}
