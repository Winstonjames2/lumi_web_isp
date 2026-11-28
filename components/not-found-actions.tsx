"use client";

import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";

export function NotFoundActions({ homeHref, backLabel, homeLabel }: {
  homeHref: string;
  backLabel: string;
  homeLabel: string;
}) {
  function goBack() {
    const navigation = (window as Window & { navigation?: { canGoBack: boolean } }).navigation;
    const hasPreviousPage = navigation?.canGoBack ||
      (window.history.length > 1 && (!navigation || Boolean(document.referrer)));
    if (hasPreviousPage) {
      window.history.back();
    } else {
      window.location.replace(homeHref);
    }
  }

  return (
    <div className="mt-7 grid w-full max-w-xs gap-3 sm:flex sm:max-w-none sm:justify-center">
      <button type="button" onClick={goBack} className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-lumi-red/45 hover:text-lumi-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumi-blue">
        <ArrowLeft className="size-4" aria-hidden="true" />{backLabel}
      </button>
      <Link href={homeHref} className="btn-glow inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-lumi-blue px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumi-blue">
        <Home className="size-4" aria-hidden="true" />{homeLabel}
      </Link>
    </div>
  );
}
