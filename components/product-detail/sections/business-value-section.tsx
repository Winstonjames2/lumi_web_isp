import { SectionHeading } from "./section-heading";
import type { ProductDetailStaticContent } from "../types";

export function BusinessValueSection({
  content,
}: {
  content: ProductDetailStaticContent;
}) {
  return (
    <section className="border-y border-black/8 bg-white">
      <div className="section-shell py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.88fr_1.12fr]">
          <SectionHeading
            eyebrow={content.businessValue.eyebrow}
            title={content.businessValue.title}
            body={content.businessValue.body}
          />
          <div className="grid gap-x-8 sm:grid-cols-2">
            {content.businessValue.outcomes.map((item) => (
              <article
                key={item.title}
                className="border-t border-black/10 py-5"
              >
                <item.icon className="h-5 w-5 text-lumi-red" />
                <h3 className="mt-4 text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink/62">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
