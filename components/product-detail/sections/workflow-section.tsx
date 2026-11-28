import { SectionHeading } from "./section-heading";
import { Link } from "@/i18n/routing";
import { ArrowRight } from "lucide-react";
import type { ProductDetailStaticContent } from "../types";

export function WorkflowSection({
  content,
}: {
  content: ProductDetailStaticContent;
}) {
  return (
    <section className="bg-[#f5f8fb]">
      <div className="section-shell py-16 lg:py-20">
        <SectionHeading
          eyebrow={content.workflow.eyebrow}
          title={content.workflow.title}
          body={content.workflow.body}
          align="center"
        />
        <div className="relative mt-12">
          <div className="absolute left-6 top-0 hidden h-full w-px bg-gradient-to-b from-lumi-red/20 via-lumi-red/35 to-lumi-orange/20 sm:block lg:left-0 lg:right-0 lg:top-1/2 lg:mx-auto lg:h-px lg:w-[84%]" />
          <div className="grid gap-4 lg:grid-cols-6">
            {content.workflow.steps.map((step, index) => (
              <article
                key={step.title}
                className="relative rounded-2xl border border-black/8 bg-white p-5 shadow-soft"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lumi-red text-white shadow-glow">
                  <step.icon className="h-5 w-5" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-ink/36">
                  {content.workflow.stepLabel} {index + 1}
                </p>
                <h3 className="mt-2 text-base font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink/60">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </div>
        {content.workflow.manualLinkText && content.workflow.manualLinkLabel && (
          <div className="mt-16 flex flex-col items-center justify-center text-center">
            <p className="mb-4 max-w-2xl text-sm leading-relaxed text-ink/70">
              {content.workflow.manualLinkText}
            </p>
            <Link
              href="/manual"
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-6 py-2.5 text-sm font-bold text-ink shadow-soft transition-all hover:scale-105 hover:border-black/20 hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-lumi-blue/50"
            >
              {content.workflow.manualLinkLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
