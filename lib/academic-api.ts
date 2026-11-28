import type { ContentTranslation, Insight, Language, Manual, ProductRow, ProductTranslation } from "./supabase/database.types";
import type { LeadPayload } from "./api";
import type { BillingCycle } from "./billing";
export type Locale = Language;
export const companyProfileLimits = {
  company_industry: 100,
  company_website: 255,
  company_size: 40,
  company_address: 240,
  company_city: 100,
  company_country: 100,
} as const;
export type CompanyProfileField = keyof typeof companyProfileLimits;
export type User = { id: string; name: string; email: string; role: "admin" | "customer"; company_name: string; phone: string; is_active: boolean }
  & Partial<Record<CompanyProfileField, string>>;
export type Plan = { id: number; product: number; product_name: string; name: string; price: string; billing_cycle: BillingCycle; is_active: boolean };
export type Product = ProductRow & { product_translations: ProductTranslation[]; plans: Plan[] };
export type InsightRecord = Insight & { content_translations: ContentTranslation[] };
export type ManualRecord = Manual & {
  content_translations: ContentTranslation[];
  product_record: { name: string; category: string } | null;
};
export type Subscription = { id: number; customer: string; customer_name: string; plan: number; plan_name: string; product_name: string; product_slug: string; price: string; instance: number; instance_name: string; status: string; start_date: string; end_date: string | null; can_access: boolean; billing_cycle?: BillingCycle | null; is_trial: boolean; workspace_label?: string; instance_description?: string; server_url?: string | null };
export type RequestItem = {
  id: number; customer_name: string; plan: number; plan_name: string; product_name: string;
  message: string; status: string; created_at: string; subscription?: number | null;
  previous_plan_name?: string | null; workspace_name?: string | null;
  billing_cycle?: BillingCycle; previous_billing_cycle?: BillingCycle | null;
  is_trial?: boolean; previous_is_trial?: boolean | null;
};
export type Instance = { id: number; product: number; product_name: string; name: string; code: string; description: string; is_active: boolean; server_url: string | null };
export const ticketStatuses = ["open", "in_progress", "resolved"] as const;
export type Ticket = { id: number; customer_name?: string; subject: string; message: string; status: typeof ticketStatuses[number]; created_at: string };
export type TicketMessage = { id: number; author_role: User["role"]; body: string; created_at: string | null };
export type TicketThread = Ticket & { support_ticket_messages: TicketMessage[] };
export type Activity = { id: number; action: string; target: string; created_at: string };
export type Row = Record<string, unknown>;
export function translationFor<T extends { language: Language }>(rows: readonly T[], locale: Locale): T | undefined {
  return rows.find(row => row.language === locale) ?? rows.find(row => row.language === "en");
}
export function money(value: string | number) {
  return new Intl.NumberFormat("en").format(Number(value)) + " MMK";
}
export function businessDate() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Yangon" });
}
export function displayDate(value: string, locale: Locale) {
  const date = value.length === 10 ? new Date(value + "T00:00:00Z") : new Date(value);
  return date.toLocaleDateString(locale === "mm" ? "my-MM" : "en-GB", {
    timeZone: value.length === 10 ? "UTC" : "Asia/Yangon", day: "numeric", month: "short", year: "numeric",
  });
}
export function subscriptionStatus(subscription: Subscription, today = businessDate()) {
  return subscription.status !== "cancelled" && subscription.end_date && subscription.end_date < today
    ? "expired"
    : subscription.status;
}
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const [route, query] = path.split("?");
  const response = await fetch("/api/" + route.replace(/^\/|\/$/g, "") + "/" + (query ? "?" + query : ""), {
    ...init, credentials: "same-origin", headers: { "Content-Type": "application/json", ...init.headers },
  });
  if (!response.ok) {
    const value = await response.json().catch(() => ({ detail: "Request failed." }));
    const message = typeof value.detail === "string" ? value.detail : Object.entries(value).map(([key, text]) => key + ": " + (Array.isArray(text) ? text.join(" ") : String(text))).join(" ") || "Request failed.";
    throw new Error(message);
  }
  return response.status === 204 ? undefined as T : await response.json() as T;
}
export const send = <T,>(path: string, body: unknown, method = "POST") => api<T>(path, { method, body: JSON.stringify(body) });

export function postLead(payload: LeadPayload) {
  return send("public/inquiries", {
    name: payload.name, company: payload.company, email: payload.email,
    subject: payload.interest,
    message: payload.phone ? payload.message + "\n\nPhone: " + payload.phone : payload.message,
  });
}

export function createSubscriptionRequest({ productPlanId, message, subscription }: {
  productPlanId?: number; message: string; subscription?: Pick<Subscription, "id" | "plan">;
}) {
  if (!productPlanId) throw new Error("This plan is unavailable.");
  return send("customer/requests", {
    plan: productPlanId,
    message,
    ...(subscription && { subscription: subscription.id, expected_plan: subscription.plan }),
  });
}
