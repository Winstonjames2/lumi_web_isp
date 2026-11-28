import { Suspense } from "react";
import { HeroSection } from "./sections/hero-section";
import { ProductDetailScrollHandler } from "./product-detail-scroll";
import { BusinessValueSection } from "./sections/business-value-section";
import { WorkflowSection } from "./sections/workflow-section";
import { ScreenshotSection } from "./sections/screenshot-section";
import { DynamicPricingSection } from "./sections/dynamic-pricing-section";
import { FAQSection } from "./sections/faq-section";
import { CTASection } from "./sections/cta-section";
import { trialFaq } from "./products/industry-copy";
import type {
  ProductDetailDynamicData,
  ProductDetailStaticContent,
} from "./types";

type ProductDetailLayoutProps = {
  product: ProductDetailDynamicData;
  content: ProductDetailStaticContent;
  locale: string;
  illustration: React.ReactNode;
};

export function ProductDetailLayout({
  product,
  content,
  locale,
  illustration,
}: ProductDetailLayoutProps) {
  const language = locale === "mm" ? 1 : 0;
  const faq = [...content.faq.items, { question: trialFaq.question[language], answer: trialFaq.answer[language] }];
  return (
    <main
      className={`overflow-x-hidden bg-white ${locale === "mm" ? "myanmar-text" : ""}`}
    >
      <Suspense fallback={null}>
        <ProductDetailScrollHandler />
      </Suspense>
      <HeroSection
        product={product}
        content={content}
        illustration={illustration}
      />
      <BusinessValueSection content={content} />

      <WorkflowSection content={content} />
      <ScreenshotSection content={content} />
      <DynamicPricingSection
        product={product}
        pricing={content.pricing}
        startTrialLabel={content.ctas.startTrial}
        locale={locale}
      />
      <FAQSection {...content.faq} items={faq} />
      <CTASection product={product} content={content} />
    </main>
  );
}

export type { ProductDetailDynamicData, ProductDetailStaticContent };
