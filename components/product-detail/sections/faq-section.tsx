import { SectionHeading } from "./section-heading";
import { FAQAccordion } from "./faq-accordion";
import type { ProductDetailStaticContent } from "../types";

export function FAQSection({ eyebrow, title, items }: ProductDetailStaticContent["faq"]) {
  return (
    <section id="product-faq" className="product-faq bg-white">
      <div className="section-shell product-faq-inner">
        <SectionHeading eyebrow={eyebrow} title={title} />
        <FAQAccordion items={items} />
      </div>
    </section>
  );
}
