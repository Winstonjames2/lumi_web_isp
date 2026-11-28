"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ArrowRight, Languages, X } from "lucide-react";

const VISIT_KEY = "lumi_language_suggestion";
let visitedThisSession = false;
let pendingCountryCheck: Promise<boolean | null> | null = null;

function hasVisited() {
  if (visitedThisSession) return true;
  try {
    const stored = localStorage.getItem(VISIT_KEY);
    if (!stored) return false;
    const record = JSON.parse(stored);
    // Older versions marked English visits before detecting the country.
    return (
      ["checked", "shown", "dismissed", "accepted"].includes(record?.status) ||
      (record?.status === "visited" && record?.locale === "mm")
    );
  } catch {
    return false;
  }
}

function rememberVisit(status: "checked" | "shown" | "dismissed" | "accepted", locale: string) {
  visitedThisSession = true;
  try {
    localStorage.setItem(VISIT_KEY, JSON.stringify({ status, locale }));
  } catch {
    // Keep the page usable when browser storage is unavailable.
  }
}

function checkVisitorCountry() {
  if (!pendingCountryCheck) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    // Share only the in-flight lookup, including React Strict Mode replays.
    pendingCountryCheck = fetch("/api/visitor-country", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return null;
        const data = await response.json();
        return typeof data?.isMyanmar === "boolean" ? data.isMyanmar : null;
      })
      .catch(() => null)
      .finally(() => {
        window.clearTimeout(timeout);
        pendingCountryCheck = null;
      });
  }
  return pendingCountryCheck;
}

export function LanguageSuggestion() {
  const locale = useLocale();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (hasVisited()) return;
    if (locale !== "en") {
      rememberVisit("checked", locale);
      return;
    }

    let active = true;
    checkVisitorCountry().then((isMyanmar) => {
      if (!active || hasVisited() || isMyanmar === null) return;
      if (isMyanmar) {
        setIsOpen(true);
      } else {
        rememberVisit("checked", locale);
      }
    });
    return () => {
      active = false;
    };
  }, [locale]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || locale !== "en" || !dialog) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    rememberVisit("shown", locale);

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, locale]);

  function dismiss() {
    rememberVisit("dismissed", "en");
    setIsOpen(false);
  }

  function switchLanguage() {
    rememberVisit("accepted", "mm");
    setIsOpen(false);
    const { pathname, search, hash } = window.location;
    router.replace(`${pathname.replace(/^\/en(?=\/|$)/, "/mm")}${search}${hash}`, {
      scroll: false,
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="language-suggestion-title"
      aria-describedby="language-suggestion-description"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-black/8 bg-white p-0 text-ink shadow-soft backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <div className="relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-lumi-red/6 to-transparent" />
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close language suggestion"
          className="absolute right-4 top-4 rounded-full p-2 text-ink/45 transition hover:bg-black/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumi-red"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>

        <div className="relative">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-lumi-red/15 bg-lumi-red/8 text-lumi-red">
            <Languages aria-hidden="true" className="h-7 w-7" />
          </div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-lumi-red">Lumi Compass · Your language</p>
          <h2 id="language-suggestion-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            Feel at home in Myanmar
          </h2>
          <div id="language-suggestion-description" className="mt-4 space-y-3 text-sm leading-6 text-ink/65">
            <p>It looks like you’re visiting from Myanmar. Would you like to explore Lumi Compass in Myanmar language?</p>
            <p lang="my" className="myanmar-text text-ink/80">Lumi Compass ကို မြန်မာဘာသာဖြင့် ကြည့်ရှုလိုပါသလား။</p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row-reverse">
            <button
              type="button"
              onClick={switchLanguage}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-lumi-red px-4 py-3 text-sm font-semibold text-white shadow-glow transition hover:bg-lumi-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumi-red"
            >
              <span lang="my" className="myanmar-text">မြန်မာဘာသာသို့ ပြောင်းရန်</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="min-h-12 rounded-xl border border-black/10 bg-white px-5 py-3 text-sm font-semibold text-ink/75 transition hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumi-red"
            >
              Continue in English
            </button>
          </div>
          <p className="mt-5 border-t border-black/6 pt-4 text-xs leading-5 text-ink/45">
            You can change your language anytime using the EN / MM switch.
          </p>
        </div>
      </div>
    </dialog>
  );
}
