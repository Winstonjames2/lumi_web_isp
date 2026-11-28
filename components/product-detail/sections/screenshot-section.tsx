import Image from "next/image";
import { SectionHeading } from "./section-heading";
import type { ProductDetailStaticContent, ScreenshotConfig } from "../types";

export function MockScreenshot({
  item,
  content,
}: {
  item: ScreenshotConfig;
  content: ProductDetailStaticContent["screenshots"];
}) {
  return (
    <article className="rounded-3xl border border-black/8 bg-white p-3 shadow-soft">
      <div className="overflow-hidden rounded-2xl border border-black/8 bg-[#f8fafc]">
        <div className="flex items-center gap-2 border-b border-black/8 bg-white px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-lumi-red" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#eab308]" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/50" />
          <span className="ml-3 rounded-full bg-ink/5 px-3 py-1 text-[0.65rem] font-semibold text-ink/45">
            {item.label}
          </span>
        </div>
        <div>
          {item.imageSrc ? (
            <Image
              src={item.imageSrc}
              alt={item.title}
              width={0}
              height={0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-auto w-full"
              draggable={false}
            />
          ) : (
            <div className="relative flex min-h-[18rem] items-center justify-center bg-black/5 text-ink/40">
              <Image
                src="/Lumi Poster.png"
                alt={item.title}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover opacity-30"
                draggable={false}
              />
              <span className="relative z-10 text-sm font-semibold">
                {item.title} Screenshot
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function ScreenshotSection({
  content,
}: {
  content: ProductDetailStaticContent;
}) {
  return (
    <section className="border-y border-black/8 bg-[#f5f8fb]">
      <div className="section-shell py-16 lg:py-20">
        <SectionHeading
          eyebrow={content.screenshots.eyebrow}
          title={content.screenshots.title}
          body={content.screenshots.body}
          align="center"
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {content.screenshots.items.map((item) => (
            <MockScreenshot
              key={item.title}
              item={item}
              content={content.screenshots}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
