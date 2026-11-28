"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { PublicContent } from "@/lib/public-content";
import { dedupedFetch } from "./http/deduped-fetch";

type ContentStore = PublicContent & {
  ready: boolean;
};

const defaultStore: ContentStore = {
  products: [],
  manuals: [],
  insights: [],
  ready: false,
};

const ContentStoreContext = createContext<ContentStore>(defaultStore);

const TTL_MS = 86_400_000;

function storageKey(locale: string) {
  return `lumi_content_${locale}`;
}

function readCache(locale: string): PublicContent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(storageKey(locale));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: PublicContent; savedAt: number };
    if (Date.now() - parsed.savedAt > TTL_MS) {
      sessionStorage.removeItem(storageKey(locale));
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(locale: string, data: PublicContent) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      storageKey(locale),
      JSON.stringify({ data, savedAt: Date.now() }),
    );
  } catch {
    // sessionStorage may be unavailable in private browsing — fail silently.
  }
}

export function ContentStoreProvider({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: string;
}) {
  const [store, setStore] = useState<ContentStore>(defaultStore);

  useEffect(() => {
    let cancelled = false;

    const cached = readCache(locale);
    if (cached) {
      // Delay state update slightly to avoid synchronous setState warning during render cycle
      setTimeout(() => {
        if (!cancelled) setStore({ ...cached, ready: true });
      }, 0);
      return;
    }

    dedupedFetch(`/api/content/public?locale=${locale}`)
      .then((res) => res.json())
      .then((data: PublicContent) => {
        if (cancelled) return;
        writeCache(locale, data);
        setStore({ ...data, ready: true });
      })
      .catch(() => {
        if (!cancelled) {
          // On error, mark as ready with empty data so the UI doesn't hang.
          setStore({ products: [], manuals: [], insights: [], ready: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [locale]);

  return (
    <ContentStoreContext.Provider value={store}>
      {children}
    </ContentStoreContext.Provider>
  );
}

/** Access the browser-cached public content store from any client component. */
export function useContentStore(): ContentStore {
  return useContext(ContentStoreContext);
}
