"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  ChevronRight,
  Package,
  BookOpen,
  FileText,
  Loader,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useContentStore } from "@/lib/content-store";

type SearchResult = {
  title: string;
  excerpt?: string;
  href: string;
  type: "product" | "manual" | "insight";
};

const typeConfig: Record<
  string,
  { icon: typeof Package; color: string; bgColor: string }
> = {
  product: { icon: Package, color: "text-blue-600", bgColor: "bg-blue-50" },
  insight: { icon: BookOpen, color: "text-green-600", bgColor: "bg-green-50" },
  manual: { icon: FileText, color: "text-purple-600", bgColor: "bg-purple-50" },
};

export function SearchDropdown() {
  const router = useRouter();
  const locale = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const store = useContentStore();

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const [insightSearch, setInsightSearch] = useState<{
    query: string;
    results: SearchResult[];
  }>({ query: "", results: [] });
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const trimmedQuery = query.trim().toLowerCase();

  const t = useTranslations("nav");

  const handleSelectResult = (result: SearchResult) => {
    router.push(result.href);
    setQuery("");
    setIsOpen(false);
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    setIsOpen(value.trim().length > 0);
    setSelectedIndex(-1);
  };

  const handleInputFocus = () => {
    if (query.trim()) {
      setIsOpen(true);
    }
  };

  const handleContainerBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const nextFocusedElement = e.relatedTarget as Node | null;

    if (!nextFocusedElement || !e.currentTarget.contains(nextFocusedElement)) {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < results.length - 1 ? prev + 1 : prev,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleSelectResult(results[selectedIndex]);
        }
        break;
      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        break;
    }
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }
  }, [isOpen]);

  useEffect(() => {
    const trimmed = trimmedQuery;
    let cancelled = false;

    if (!trimmed) {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      return;
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const timerId = setTimeout(async () => {
      if (cancelled) return;

      try {
        const response = await fetch(
          `/api/search/insights?q=${encodeURIComponent(trimmed)}&language=${locale}`,
        );
        if (!response.ok) throw new Error("Search failed");

        const data = await response.json();
        const insights = Array.isArray(data) ? data : data.results || [];

        // Merge insights on top of the local results
        const insightResults: SearchResult[] = insights.map((ba: any) => ({
          title: ba.title,
          excerpt: ba.excerpt,
          href: `/${locale}/blog/${ba.slug}`,
          type: "insight" as const,
        }));

        if (cancelled) return;
        setInsightSearch({ query: trimmed, results: insightResults });
      } catch (error) {
        console.error("Backend search failed", error);
        if (!cancelled) {
          setInsightSearch({ query: trimmed, results: [] });
        }
      } finally {
        if (debounceTimerRef.current === timerId) {
          debounceTimerRef.current = null;
        }
      }
    }, 300);
    debounceTimerRef.current = timerId;

    return () => {
      cancelled = true;
      if (debounceTimerRef.current === timerId) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [trimmedQuery, locale]);

  const localResults = useMemo<SearchResult[]>(() => {
    if (!trimmedQuery || !store.ready) {
      return [];
    }

    const nextResults: SearchResult[] = [];

    store.products.forEach((p) => {
      if (p.is_ready === false) return;
      if (
        p.name.toLowerCase().includes(trimmedQuery) ||
        p.summary.toLowerCase().includes(trimmedQuery) ||
        p.category.toLowerCase().includes(trimmedQuery)
      ) {
        nextResults.push({
          title: p.name,
          href: `/${locale}/features/${p.slug}`,
          type: "product",
        });
      }
    });

    store.manuals.forEach((m) => {
      if (
        m.title.toLowerCase().includes(trimmedQuery) ||
        m.excerpt.toLowerCase().includes(trimmedQuery) ||
        m.category.toLowerCase().includes(trimmedQuery)
      ) {
        nextResults.push({
          title: m.title,
          href: `/${locale}/manual/${m.slug}`,
          type: "manual",
        });
      }
    });

    return nextResults;
  }, [trimmedQuery, locale, store.manuals, store.products, store.ready]);

  const results =
    insightSearch.query === trimmedQuery
      ? [...localResults, ...insightSearch.results]
      : localResults;
  const isLoading =
    trimmedQuery.length > 0 && insightSearch.query !== trimmedQuery;

  const getTypeConfig = (type: string) => {
    const normalizedType = type.toLowerCase();
    return typeConfig[normalizedType] || typeConfig.insight;
  };

  const products = results.filter((r) => r.type === "product");
  const manuals = results.filter((r) => r.type === "manual");
  const insights = results.filter((r) => r.type === "insight");
  const groupedResults = [
    { title: "Products", items: products },
    { title: "Manuals", items: manuals },
    { title: "Insights", items: insights },
  ].filter((group) => group.items.length > 0);

  let flatIndex = 0;

  return (
    <div
      ref={dropdownRef}
      onBlur={handleContainerBlur}
      className="relative w-full"
    >
      <div className="flex items-center gap-2 rounded-xl border border-black/8 bg-[#f4f5f7] px-3 py-2 transition-all duration-200 focus-within:border-lumi-red/30 focus-within:bg-white focus-within:shadow-sm">
        <Search className="h-4 w-4 shrink-0 text-ink/50" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={handleInputFocus}
          placeholder={t("searchPlaceholder")}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink/45"
        />
        {isLoading && (
          <Loader className="h-4 w-4 shrink-0 animate-spin text-ink/50" />
        )}
        {query && !isLoading && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              handleInputChange("");
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="inline-flex h-5 w-5 items-center justify-center rounded text-ink/50 hover:bg-black/5 hover:text-ink/75"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full  w-[300px] left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-black/8 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.14)]">
          {results.length === 0 && !isLoading ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-medium text-ink">{t("noResults")}</p>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto py-2 w-[300px]">
              {groupedResults.map((group) => {
                return (
                  <div key={group.title}>
                    <div className="sticky top-0 z-10 bg-white/95 px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink/45 backdrop-blur-sm">
                      {group.title}
                    </div>
                    {group.items.map((result) => {
                      const TypeIcon = getTypeConfig(result.type).icon;
                      const currentIndex = flatIndex++;
                      const isSelected = currentIndex === selectedIndex;

                      return (
                        <button
                          key={`${result.href}-${result.title}`}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSelectResult(result)}
                          onMouseEnter={() => setSelectedIndex(currentIndex)}
                          onMouseLeave={() => setSelectedIndex(-1)}
                          className={`group w-full px-3 py-1.5 text-left transition-all duration-150 ${
                            isSelected
                              ? "bg-lumi-red/[0.07]"
                              : "hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-start gap-3 rounded-xl px-2 py-2">
                            <div
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 ${getTypeConfig(result.type).bgColor} ${
                                isSelected ? "ring-1 ring-lumi-red/20" : ""
                              }`}
                            >
                              <TypeIcon
                                className={`h-4 w-4 ${getTypeConfig(result.type).color}`}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p
                                className={`mt-1 line-clamp-1 font-semibold transition-colors duration-150 ${
                                  isSelected
                                    ? "text-lumi-red"
                                    : "text-ink group-hover:text-lumi-red"
                                }`}
                              >
                                {result.title}
                              </p>
                            </div>

                            <div
                              className={`flex shrink-0 items-center gap-1 transition-all duration-200 ${
                                isSelected
                                  ? "translate-x-0 text-lumi-red"
                                  : "-translate-x-1 text-lumi-red/0 group-hover:translate-x-0 group-hover:text-lumi-red"
                              }`}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
