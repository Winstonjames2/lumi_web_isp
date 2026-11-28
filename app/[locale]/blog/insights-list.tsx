"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import { ArrowRight, FileText, Loader2 } from "lucide-react";
import { InsightImage } from "@/components/insight-image";
import { formatInsightTagsLine } from "@/components/insight-tags";
import type { PublicInsightSummary } from "@/lib/api";

type Props = {
  initialInsights: PublicInsightSummary[];
  initialHasMore: boolean;
  language: string;
};

export function InsightsList({ initialInsights, initialHasMore, language }: Props) {
  const [insights, setInsights] =
    useState<PublicInsightSummary[]>(initialInsights);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const loadMore = async () => {
    if (isLoading || !hasMore) return;
    setIsLoading(true);

    try {
      const nextPage = page + 1;
      const res = await fetch(
        `/api/search/insights?page=${nextPage}&language=${language}`,
      );
      const data = await res.json();
      const newInsights = Array.isArray(data) ? data : data.results || [];
      const hasMoreData = data.next !== null && newInsights.length === 25;

      if (newInsights.length > 0) {
        setInsights((prev) => [...prev, ...newInsights]);
        setPage(nextPage);
      }
      setHasMore(hasMoreData);
    } catch (error) {
      console.error("Failed to load more insights", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {insights.map((insight) => (
        <Link
          key={insight.slug}
          href={`/blog/${insight.slug}`}
          className="group shimmer card-hover-lift glow-border overflow-hidden rounded-2xl border border-black/8 bg-white shadow-soft transition-all duration-300 hover:border-lumi-red/30 stagger-card"
        >
          <div className="relative h-44 overflow-hidden">
            <InsightImage
              src={insight.image}
              alt={insight.title}
              fill
              sizes="(min-width: 1024px) 32vw, 96vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="p-6">
            <FileText className="h-5 w-5 text-lumi-red" />
            <p className="mt-5 text-xs font-semibold uppercase text-ink/45">
              {formatInsightTagsLine(insight.tags, insight.readTime)}
            </p>
            <h2 className="mt-3 line-clamp-2 text-xl font-semibold leading-7 text-ink">
              {insight.title}
            </h2>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink/64">
              {insight.excerpt}
            </p>
            <span className="mt-6 inline-flex items-center gap-2 rounded-lg bg-lumi-red px-3 py-2 text-sm font-semibold text-white transition-colors duration-200 group-hover:bg-lumi-blue">
              {language === "mm" ? "ဆောင်းပါးဖွင့်ရန်" : "Open insight"}{" "}
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      ))}

      {hasMore && (
        <div className="col-span-full flex justify-center mt-8">
          <button
            onClick={loadMore}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-lumi-red/30 bg-white px-6 py-3 text-sm font-semibold text-lumi-red transition-colors duration-200 hover:bg-lumi-red/5 disabled:opacity-50"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {language === "mm" ? "နောက်ထပ်ပြပါ" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
