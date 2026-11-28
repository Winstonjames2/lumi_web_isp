"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { Link } from "@/i18n/routing";
import { InsightImage } from "@/components/insight-image";
import { formatInsightTagsLine } from "@/components/insight-tags";

type InsightItem = {
  slug: string;
  image: string;
  title: string;
  excerpt: string;
  tags: string[];
  readTime: string;
};

type InsightsCarouselProps = {
  insights: InsightItem[];
  openLabel: string;
  exploreLabel: string;
};

export function InsightsCarousel({
  insights,
  openLabel,
  exploreLabel,
}: InsightsCarouselProps) {
  const railRef = useRef<HTMLDivElement | null>(null);

  const scrollByAmount = (direction: "left" | "right") => {
    if (!railRef.current) return;
    const amount = Math.max(railRef.current.clientWidth * 0.85, 280);
    railRef.current.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-end gap-2">
        <button
          type="button"
          aria-label="Scroll insights left"
          onClick={() => scrollByAmount("left")}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white text-ink/70 transition-all duration-200 hover:border-lumi-red/35 hover:text-lumi-red"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Scroll insights right"
          onClick={() => scrollByAmount("right")}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white text-ink/70 transition-all duration-200 hover:border-lumi-red/35 hover:text-lumi-red"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={railRef}
        className="flex snap-x py-5 snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {insights.map((insight) => (
          <Link
            key={insight.slug}
            href={`/blog/${insight.slug}`}
            className="group shimmer card-hover-lift min-w-[22rem] max-w-[22rem] snap-start rounded-2xl border border-black/8 bg-white p-6 shadow-soft transition-all duration-300 hover:border-lumi-red/40 sm:min-w-[22rem] sm:max-w-[22rem]"
          >
            <div className="relative h-40 overflow-hidden rounded-xl">
              <InsightImage
                src={insight.image}
                alt={insight.title}
                fill
                sizes="(min-width: 1024px) 24vw, 80vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <FileText className="mt-4 h-5 w-5 text-lumi-red transition-transform duration-300 group-hover:scale-110" />
            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-ink/45">
              {formatInsightTagsLine(insight.tags, insight.readTime)}
            </p>
            <h3 className="mt-3 line-clamp-2 text-lg font-semibold leading-6 text-ink">
              {insight.title}
            </h3>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink/64">
              {insight.excerpt}
            </p>
            <div className="mt-5 flex items-end justify-end gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-lumi-red px-3 py-2 text-xs font-semibold text-white transition-colors duration-200 group-hover:bg-lumi-blue">
                {openLabel} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
