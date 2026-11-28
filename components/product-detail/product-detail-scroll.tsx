"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { PRODUCT_PRICING_SECTION_ID } from "@/lib/product-checkout";

export function ProductDetailScrollHandler() {
  const searchParams = useSearchParams();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hasPlan = searchParams.has("plan");
    const hash = window.location.hash.replace("#", "");
    if (hash !== PRODUCT_PRICING_SECTION_ID && !hasPlan) return;

    const timer = window.setTimeout(() => {
      document
        .getElementById(PRODUCT_PRICING_SECTION_ID)
        ?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  return null;
}
