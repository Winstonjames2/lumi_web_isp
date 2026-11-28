import { Link } from "@/i18n/routing";
import { Clock3 } from "lucide-react";
import { ScrollToPricingLink } from "./scroll-to-pricing-link";
import type { ProductDetailDynamicData, ProductDetailStaticContent } from "../types";

export function CTASection({
  product,
  content,
}: {
  product: ProductDetailDynamicData;
  content: ProductDetailStaticContent;
}) {
  return (
    <section className="bg-[#f5f8fb] pb-16 lg:pb-20">
      <div className="section-shell">
        <div className="overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#101820_0%,#551313_58%,#ff3a3a_100%)] p-8 text-white shadow-[0_28px_80px_rgba(16,24,32,0.22)] sm:p-10 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/54">
                {content.finalCta.eyebrow}
              </p>
              <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-normal sm:text-4xl">
                {content.finalCta.headline}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/68 sm:text-base">
                {content.finalCta.subheadline}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <ScrollToPricingLink
                slug={product.slug}
                label={content.ctas.startTrial}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-white/90"
              />
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/22 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                {content.ctas.bookDemo} <Clock3 className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
