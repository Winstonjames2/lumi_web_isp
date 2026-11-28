import { safeRaw, safeText, withIcons } from "../../utils";
import type {
  FAQItem,
  HeroVisualContent,
  ProductDetailStaticContent,
  RawCopyBlock,
  RawScreenshot,
  RawWorkflowStep,
  TranslationAccessor,
} from "../../types";
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Gauge,
  LayoutDashboard,
  MapPinned,
  PackageCheck,
  Truck,
} from "lucide-react";

const outcomeIcons = [Clock3, Gauge, LayoutDashboard, CheckCircle2];
const workflowIcons = [
  ClipboardCheck,
  LayoutDashboard,
  Truck,
  MapPinned,
  PackageCheck,
  BarChart3,
];

const fallback = {
  eyebrow: "Logistics ERP platform",
  ctas: {
    startTrial: "Start Free Trial",
    bookDemo: "Book Demo",
  },
  heroVisual: {
    eyebrow: "Live logistics command",
  },
  businessValue: {
    eyebrow: "Business value",
    title: "Run logistics with fewer delays and clearer accountability",
    body: "Lumi Logistics ERP centralizes dispatch, warehouse, fleet, customer, and reporting workflows so operations teams can make faster decisions with reliable data.",
    outcomes: [
      {
        title: "Reduce delivery delays",
        body: "Spot route issues, dispatch gaps, and loading bottlenecks before they become customer escalations.",
      },
      {
        title: "Improve fleet utilization",
        body: "Keep vehicles, drivers, assignments, and status changes visible from one operational view.",
      },
      {
        title: "Centralize operations",
        body: "Replace scattered spreadsheets with shared workflows for orders, dispatch, tracking, and inventory.",
      },
      {
        title: "Improve satisfaction",
        body: "Give teams and customers better shipment clarity with fewer manual status follow-ups.",
      },
    ],
  },
  workflow: {
    eyebrow: "Workflow",
    title: "A connected logistics workflow from order to insight",
    body: "Each stage stays visible, assigned, and ready for reporting, giving managers a clear picture of what is moving and what needs attention.",
    stepLabel: "Step",
    manualLinkText:
      "For detailed information regarding our workflows, please consult the product manuals.",
    manualLinkLabel: "View Manuals",
    steps: [
      {
        title: "Customer Order",
        body: "Capture shipment requests, customer details, destinations, and service requirements.",
      },
      {
        title: "Dispatch Planning",
        body: "Group orders, review capacity, and prepare dispatch schedules.",
      },
      {
        title: "Vehicle Assignment",
        body: "Assign trucks, drivers, routes, and loading windows to each shipment.",
      },
      {
        title: "Shipment Tracking",
        body: "Monitor shipment status, milestones, exceptions, and customer updates.",
      },
      {
        title: "Delivery Confirmation",
        body: "Confirm delivery, close tasks, and keep proof of completion organized.",
      },
      {
        title: "Analytics & Reporting",
        body: "Review delivery performance, utilization, delays, and operational trends.",
      },
    ],
  },

  screenshots: {
    eyebrow: "Product screens",
    title: "Operational dashboards designed for daily logistics work",
    body: "These frontend-configured screenshots can be replaced later with real product captures without changing the shared layout.",
    items: [
      {
        title: "Dashboard",
        label: "Business Overview",
        imageSrc: "/imgs/lumi-compass-dashboard.jpeg",
      },
      {
        title: "Receive Goods",
        label: "Create and Print Voucher",
        imageSrc: "/imgs/lumi-compass-rcgoods.png",
      },
    ],
  },
  pricing: {
    eyebrow: "Pricing",
    title: "Choose the plan that fits your logistics operation",
    body: "Switch between flexible monthly billing and annual plans with built-in savings. All prices in MMK — no surprises at checkout.",
    recommended: "Most popular",
    monthlyToggle: "Monthly",
    yearlyToggle: "Yearly",
    saveUpTo: "Save up to {percent}%",
    savePercent: "Save {percent}%",
    savePerYear: "You save {amount}/year",
    monthlyBilling: "Flexible billing",
    perMonthMonthly: "per month, billed monthly",
    annualBilling: "Annual plan",
    perMonthAnnual: "per month, billed annually",
    billedYearly: "{amount} billed once per year",
    bestValue: "Best value",
    custom: "Custom pricing",
    backendManaged: "Plan inclusions are managed by the backend plan catalog.",
    footnote:
      "Prices reflect your published plan catalog. Final quotes may vary by seats, integrations, and contract terms.",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions logistics teams ask before rollout",
    items: [
      {
        question:
          "Can Lumi Logistics ERP support multiple warehouses and fleets?",
        answer:
          "Yes. The product page is designed around centralized logistics operations, including warehouse visibility, fleet assignment, dispatch planning, and shipment tracking.",
      },
      {
        question: "Can customers track their own shipments?",
        answer:
          "The logistics experience includes customer portal positioning, so customers can receive clearer status visibility while internal teams keep control of operational workflows.",
      },
      {
        question: "How are plan features controlled?",
        answer:
          "Plan features are rendered from backend plan data. When admins update plan feature lists, the product detail page reflects those changes without changing frontend content.",
      },
      {
        question: "Can this layout be reused for other ERP products?",
        answer:
          "Yes. Warehouse, retail, manufacturing, and HR products can reuse ProductDetailLayout while supplying their own static sections, screenshots, workflow, and FAQ content.",
      },
    ],
  },
  finalCta: {
    eyebrow: "Lumi ERP",
    headline: "Manage Logistics Operations From One Platform",
    subheadline:
      "Track shipments, manage fleets, optimize warehouses and improve customer experience with Lumi Logistics ERP.",
  },
};

export function createLogisticsProductDetailContent(
  t: TranslationAccessor,
): ProductDetailStaticContent {
  const heroVisual = safeRaw<HeroVisualContent>(
    t,
    "logistics.heroVisual",
    fallback.heroVisual,
  );
  const outcomeCopy = safeRaw<RawCopyBlock[]>(
    t,
    "logistics.businessValue.outcomes",
    fallback.businessValue.outcomes,
  );
  const workflowSteps = safeRaw<RawWorkflowStep[]>(
    t,
    "logistics.workflow.steps",
    fallback.workflow.steps,
  );
  const screenshotItems = safeRaw<RawScreenshot[]>(
    t,
    "logistics.screenshots.items",
    fallback.screenshots.items,
  );

  return {
    eyebrow: safeText(t, "logistics.eyebrow", fallback.eyebrow),
    ctas: {
      startTrial: safeText(t, "ctas.startTrial", fallback.ctas.startTrial),
      bookDemo: safeText(t, "ctas.bookDemo", fallback.ctas.bookDemo),
    },
    heroVisual,
    businessValue: {
      eyebrow: safeText(
        t,
        "logistics.businessValue.eyebrow",
        fallback.businessValue.eyebrow,
      ),
      title: safeText(
        t,
        "logistics.businessValue.title",
        fallback.businessValue.title,
      ),
      body: safeText(
        t,
        "logistics.businessValue.body",
        fallback.businessValue.body,
      ),
      outcomes: withIcons(outcomeCopy, outcomeIcons),
    },
    workflow: {
      eyebrow: safeText(
        t,
        "logistics.workflow.eyebrow",
        fallback.workflow.eyebrow,
      ),
      title: safeText(t, "logistics.workflow.title", fallback.workflow.title),
      body: safeText(t, "logistics.workflow.body", fallback.workflow.body),
      stepLabel: safeText(
        t,
        "logistics.workflow.stepLabel",
        fallback.workflow.stepLabel,
      ),
      manualLinkText: safeText(
        t,
        "logistics.workflow.manualLinkText",
        fallback.workflow.manualLinkText || "",
      ),
      manualLinkLabel: safeText(
        t,
        "logistics.workflow.manualLinkLabel",
        fallback.workflow.manualLinkLabel || "",
      ),
      steps: workflowSteps.map((item, index) => ({
        icon: workflowIcons[index % workflowIcons.length],
        title: item.title || "",
        body: item.body || "",
      })),
    },

    screenshots: {
      eyebrow: safeText(
        t,
        "logistics.screenshots.eyebrow",
        fallback.screenshots.eyebrow,
      ),
      title: safeText(
        t,
        "logistics.screenshots.title",
        fallback.screenshots.title,
      ),
      body: safeText(
        t,
        "logistics.screenshots.body",
        fallback.screenshots.body,
      ),
      items: screenshotItems.map((item, index) => ({
        title: item.title || fallback.screenshots.items[index]?.title || "",
        label: item.label || fallback.screenshots.items[index]?.label || "",
        imageSrc: item.imageSrc || "",
      })),
    },
    pricing: {
      eyebrow: safeText(t, "pricing.eyebrow", fallback.pricing.eyebrow),
      title: safeText(t, "pricing.title", fallback.pricing.title),
      body: safeText(t, "pricing.body", fallback.pricing.body),
      recommended: safeText(
        t,
        "pricing.recommended",
        fallback.pricing.recommended,
      ),
      monthlyToggle: safeText(
        t,
        "pricing.monthlyToggle",
        fallback.pricing.monthlyToggle,
      ),
      yearlyToggle: safeText(
        t,
        "pricing.yearlyToggle",
        fallback.pricing.yearlyToggle,
      ),
      saveUpTo: safeText(t, "pricing.saveUpTo", fallback.pricing.saveUpTo),
      savePercent: safeText(
        t,
        "pricing.savePercent",
        fallback.pricing.savePercent,
      ),
      savePerYear: safeText(
        t,
        "pricing.savePerYear",
        fallback.pricing.savePerYear,
      ),
      monthlyBilling: safeText(
        t,
        "pricing.monthlyBilling",
        fallback.pricing.monthlyBilling,
      ),
      perMonthMonthly: safeText(
        t,
        "pricing.perMonthMonthly",
        fallback.pricing.perMonthMonthly,
      ),
      annualBilling: safeText(
        t,
        "pricing.annualBilling",
        fallback.pricing.annualBilling,
      ),
      perMonthAnnual: safeText(
        t,
        "pricing.perMonthAnnual",
        fallback.pricing.perMonthAnnual,
      ),
      billedYearly: safeText(
        t,
        "pricing.billedYearly",
        fallback.pricing.billedYearly,
      ),
      bestValue: safeText(t, "pricing.bestValue", fallback.pricing.bestValue),
      custom: safeText(t, "pricing.custom", fallback.pricing.custom),
      backendManaged: safeText(
        t,
        "pricing.backendManaged",
        fallback.pricing.backendManaged,
      ),
      footnote: safeText(t, "pricing.footnote", fallback.pricing.footnote),
    },
    faq: {
      eyebrow: safeText(t, "logistics.faq.eyebrow", fallback.faq.eyebrow),
      title: safeText(t, "logistics.faq.title", fallback.faq.title),
      items: safeRaw<FAQItem[]>(t, "logistics.faq.items", fallback.faq.items),
    },
    finalCta: {
      eyebrow: safeText(t, "finalCta.eyebrow", fallback.finalCta.eyebrow),
      headline: safeText(t, "finalCta.headline", fallback.finalCta.headline),
      subheadline: safeText(
        t,
        "finalCta.subheadline",
        fallback.finalCta.subheadline,
      ),
    },
  };
}
