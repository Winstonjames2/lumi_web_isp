import type { ERPProduct } from "./api";
import type { Language } from "./supabase/database.types";
export type { Language } from "./supabase/database.types";

export function normalizeLanguage(language?: string): Language {
  return language === "mm" ? "mm" : "en";
}

export const partnerLogos = [
  { name: "Myanmar Express Logistics", initials: "ME", brandColor: "#1a3a5c" },
  { name: "Apex Cold Chain", initials: "AC", brandColor: "#0d8a8a" },
  { name: "Golden Route Transport", initials: "GR", brandColor: "#b8860b" },
  { name: "Delta Retail Supply", initials: "DR", brandColor: "#2d6a4f" },
  { name: "Shwe Hub Trading", initials: "SH", brandColor: "#5b2c8e" },
  { name: "North Star Cargo", initials: "NS", brandColor: "#8b1a1a" },
];

export function getPartnerLogos() {
  return partnerLogos;
}

export function localizeERPProducts(products: ERPProduct[], language: Language) {
  if (language === "en") return products;

  const translations: Record<string, Pick<ERPProduct, "name" | "category" | "summary" | "billing_cycle">> = {
    "logistics-erp": {
      name: "Lumi Logistics ERP",
      category: "Logistics",
      summary:
        "ကုန်လက်ခံခြင်း၊ inventory၊ dispatch planning၊ truck dispatch၊ document နှင့် management report များအတွက် logistics management စနစ်။",
      billing_cycle: "လစဉ်",
    },
    "warehouse-plus": {
      name: "Lumi Warehouse Plus",
      category: "Warehouse",
      summary:
        "Multi-location stock၊ movement review၊ exception hold နှင့် customer-specific inventory view များအတွက် warehouse control module။",
      billing_cycle: "လစဉ်",
    },
    "fleet-tracking": {
      name: "Lumi Fleet Tracking",
      category: "Fleet",
      summary:
        "Route status၊ assigned truck၊ driver accountability နှင့် customer-facing delivery update များအတွက် vehicle visibility layer။",
      billing_cycle: "လစဉ်",
    },
  };

  return products.map((product) => {
    const fallback = translations[product.slug];
    if (!fallback) return product;
    return {
      ...product,
      name: product.name || fallback.name,
      category: product.category || fallback.category,
      summary: product.summary || fallback.summary,
      billing_cycle: product.billing_cycle || fallback.billing_cycle,
    };
  });
}
