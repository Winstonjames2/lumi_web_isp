"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "@/i18n/routing";
import type { ERPProduct } from "@/lib/api";
import { resolveIcon } from "@/lib/icon-map";

export function FeaturesBrowser({
  products,
  language,
  heroTitle,
  heroBody,
  labels,
}: {
  products: ERPProduct[];
  language: "en" | "mm";
  heroTitle: string;
  heroBody: string;
  labels: {
    searchPlaceholder: string;
    filterAllLabel: string;
    filterLabel: string;
    noResults: string;
    details: string;
    comingSoon: string;
    badgeComingSoon: string;
  };
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const categories = useMemo(
    () =>
      Array.from(new Set(products.map((product) => product.category))).sort(),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        category === "all" || product.category === category;
      const matchesQuery =
        !normalizedQuery ||
        [product.name, product.category, product.summary]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, products, query]);

  return (
    <div className="grid gap-7">
      <div className="rounded-[2rem] border border-black/8 bg-white p-8 shadow-soft">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-lumi-red">
            {labels.filterLabel}
          </p>
          <h1
            className={`mt-4 font-semibold text-ink ${language === "mm" ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"}`}
          >
            {heroTitle}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-ink/70 sm:text-lg">
            {heroBody}
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-4xl">
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
            <div className="relative rounded-3xl border border-black/10 bg-[#f9f9f9] px-5 py-4 shadow-sm focus-within:border-lumi-red/20">
              <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/55" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full bg-transparent pl-12 text-sm text-ink outline-none placeholder:text-ink/50 sm:text-base"
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCategory("all")}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  category === "all"
                    ? "border-lumi-red bg-lumi-red/10 text-lumi-red"
                    : "border-black/10 bg-white text-ink hover:border-black/20"
                }`}
              >
                {labels.filterAllLabel}
              </button>
              {categories.map((categoryOption) => (
                <button
                  key={categoryOption}
                  type="button"
                  onClick={() => setCategory(categoryOption)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    category === categoryOption
                      ? "border-lumi-red bg-lumi-red/10 text-lumi-red"
                      : "border-black/10 bg-white text-ink hover:border-black/20"
                  }`}
                >
                  {categoryOption}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-[2rem] border border-black/8 bg-white p-10 text-center shadow-soft">
          <p className="text-xl font-semibold text-ink">{labels.noResults}</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => {
            const ProductIcon = resolveIcon(product.icon_key);
            return (
              <article
                key={product.slug}
                className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-white p-8 shadow-soft transition duration-200 hover:-translate-y-1 hover:border-lumi-red/20 hover:shadow-xl"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lumi-red/10 text-lumi-red">
                    <ProductIcon className="h-6 w-6" />
                  </div>
                  {product.is_ready ? (
                    <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                      60-Day Trial
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-500">
                      {labels.badgeComingSoon}
                    </span>
                  )}
                </div>
                <span className="mt-5 inline-flex rounded-full bg-lumi-red/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-lumi-red">
                  {product.category}
                </span>
                <h3 className="mt-6 text-2xl font-semibold text-ink">
                  {product.name}
                </h3>
                <p className="mt-4 text-sm leading-6 text-ink/70">
                  {product.summary}
                </p>
                <div className="mt-8">
                  {product.is_ready ? (
                    <Link
                      href={`/features/${product.slug}`}
                      className="inline-flex items-center justify-center rounded-full bg-lumi-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-lumi-blue"
                    >
                      {labels.details}
                    </Link>
                  ) : (
                    <span className="inline-flex items-center justify-center rounded-full bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-400 cursor-not-allowed">
                      {labels.comingSoon}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
