import React from "react";
import { MonitorSmartphone } from "lucide-react";
import { Link } from "@/i18n/routing";
import { ScrollToPricingLink } from "./scroll-to-pricing-link";
import { resolveIcon } from "@/lib/icon-map";
import type {
  ProductDetailDynamicData,
  ProductDetailStaticContent,
} from "../types";

export function HeroSection({
  product,
  content,
  illustration,
}: {
  product: ProductDetailDynamicData;
  content: ProductDetailStaticContent;
  illustration: React.ReactNode;
}) {
  const productIcon = resolveIcon(product.iconKey);

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(135deg,#f8fafc_0%,#ffffff_44%,#fff3f3_100%)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lumi-red/30 to-transparent" />
      <div className="section-shell grid gap-10 pb-10 pt-8 sm:pt-12 lg:grid-cols-[0.96fr_1.04fr] lg:items-center lg:pb-8 lg:pt-8">
        <div className="fade-in-up">
          <div className="inline-flex items-center gap-3 rounded-2xl border border-black/8 bg-white/80 px-4 py-3 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red">
              {React.createElement(productIcon, { className: "h-5 w-5" })}
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-ink/48">
              {product.category}
            </p>
          </div>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-normal text-ink sm:text-5xl lg:text-6xl">
            {product.name}
          </h1>
          {product.tagline ? (
            <p className="mt-5 max-w-2xl text-xl font-medium leading-8 text-lumi-red">
              {product.tagline}
            </p>
          ) : null}
          <p className="mt-4 max-w-2xl text-base leading-8 text-ink/68 sm:text-lg">
            {product.summary}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ScrollToPricingLink
              slug={product.slug}
              label={content.ctas.startTrial}
              className="btn-glow inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-lumi-red px-6 py-3 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-lumi-blue"
            />
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-black/12 bg-white px-6 py-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:border-lumi-red hover:text-lumi-red"
            >
              {content.ctas.bookDemo} <MonitorSmartphone className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="fade-in-up fade-in-up-delay-2">{illustration}</div>
      </div>
    </section>
  );
}
