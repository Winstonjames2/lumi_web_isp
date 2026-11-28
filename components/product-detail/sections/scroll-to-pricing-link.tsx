"use client";

import type { MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import {
  PRODUCT_PRICING_SECTION_ID,
  productDetailPricingHref,
} from "@/lib/product-checkout";

export function ScrollToPricingLink({
  slug,
  label,
  className,
}: {
  slug: string;
  label: string;
  className?: string;
}) {
  function scrollToPricing(event: MouseEvent<HTMLAnchorElement>) {
    if (typeof window === "undefined") return;
    const onSamePage = window.location.pathname.includes(`/features/${slug}`);
    if (!onSamePage) return;
    event.preventDefault();
    document
      .getElementById(PRODUCT_PRICING_SECTION_ID)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${PRODUCT_PRICING_SECTION_ID}`,
    );
  }

  return (
    <a
      href={productDetailPricingHref(slug)}
      onClick={scrollToPricing}
      className={className}
    >
      {label} <ArrowRight className="h-4 w-4" />
    </a>
  );
}
