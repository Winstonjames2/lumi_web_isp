import type { ERPProductPlan } from "@/lib/api";
import type { LucideIcon } from "lucide-react";

export type TranslationAccessor = {
  (key: string, values?: Record<string, string | number | Date>): string;
  raw: (key: string) => unknown;
};

export type ProductDetailDynamicData = {
  name: string;
  slug: string;
  category: string;
  iconKey?: string;
  monthlyPrice: string;
  billingCycle: string;
  tagline?: string;
  summary: string;
  description?: string;
  sortOrder: number;
  version: number;
  plans?: ERPProductPlan[];
};

export type CopyBlock = {
  title: string;
  body: string;
};

export type IconBlock = CopyBlock & {
  icon: LucideIcon;
};

export type WorkflowStep = CopyBlock & {
  icon: LucideIcon;
};

export type ScreenshotConfig = {
  title: string;
  label: string;
  imageSrc?: string;
};

export type FAQItem = {
  question: string;
  answer: string;
};

export type HeroVisualContent = {
  eyebrow: string;
};

export type ProductDetailStaticContent = {
  eyebrow: string;
  ctas: {
    startTrial: string;
    bookDemo: string;
  };
  heroVisual: HeroVisualContent;
  businessValue: {
    eyebrow: string;
    title: string;
    body: string;
    outcomes: IconBlock[];
  };
  workflow: {
    eyebrow: string;
    title: string;
    body: string;
    stepLabel: string;
    manualLinkText?: string;
    manualLinkLabel?: string;
    steps: WorkflowStep[];
  };

  screenshots: {
    eyebrow: string;
    title: string;
    body: string;
    items: ScreenshotConfig[];
  };
  pricing: {
    eyebrow: string;
    title: string;
    body: string;
    recommended: string;
    monthlyToggle: string;
    yearlyToggle: string;
    saveUpTo: string;
    savePercent: string;
    savePerYear: string;
    monthlyBilling: string;
    perMonthMonthly: string;
    annualBilling: string;
    perMonthAnnual: string;
    billedYearly: string;
    bestValue: string;
    custom: string;
    backendManaged: string;
    footnote: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    items: FAQItem[];
  };
  finalCta: {
    eyebrow: string;
    headline: string;
    subheadline: string;
  };
};

export type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  body?: string;
  align?: "left" | "center";
};

export type RawCopyBlock = {
  title?: string;
  body?: string;
};

export type RawKpi = {
  label?: string;
  value?: string;
  detail?: string;
};

export type RawWorkflowStep = RawCopyBlock;

export type RawScreenshot = {
  title?: string;
  label?: string;
  imageSrc?: string;
};
