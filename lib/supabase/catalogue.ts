import { publicDatabase, type Database } from "./server";
import {
  translationFor,
  type InsightRecord,
  type Locale,
  type ManualRecord,
  type Product,
} from "@/lib/academic-api";

const productColumns =
  "id,name,slug,category,is_active,product_translations(*),plans(*)";
export const insightColumns = "*,content_translations(*)";
export const manualColumns = "*,content_translations(*),product_record:products(name,category)";

export async function productsFrom(
  db: Database,
  includeInactive = false,
): Promise<Product[]> {
  let query = db.from("products").select(productColumns).order("id");
  if (!includeInactive) query = query.eq("is_active", true);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Product[]).map((product) => ({
    ...product,
    plans: product.plans
      .filter((row) => row.is_active)
      .sort((first, second) => {
        const firstIsTrial = first.name.toLowerCase().includes("trial");
        const secondIsTrial = second.name.toLowerCase().includes("trial");
        if (firstIsTrial !== secondIsTrial) return firstIsTrial ? -1 : 1;
        return first.id - second.id;
      })
      .map((plan) => ({
        ...plan,
        product_name: product.name,
        price: String(plan.price),
      })),
  }));
}

export async function publicProducts() {
  const db = publicDatabase();
  if (!db) throw new Error("Configure Supabase to load the live catalogue.");
  return productsFrom(db);
}

export function publicManuals(search = "", locale?: Locale) {
  return publicEditorialRows<ManualRecord>("manuals", manualColumns, search, locale);
}

export function publicInsights(search = "", locale?: Locale) {
  return publicEditorialRows<InsightRecord>("insights", insightColumns, search, locale);
}

async function publicEditorialRows<Entry extends ManualRecord | InsightRecord>(
  table: "manuals" | "insights",
  columns: string,
  search: string,
  locale?: Locale,
): Promise<Entry[]> {
  const db = publicDatabase();
  if (!db) return [];
  const { data, error } = await db
    .from(table)
    .select(columns)
    .order("published_at", { ascending: false });
  if (error) throw new Error(error.message);
  const text = search.trim().toLowerCase().slice(0, 200);
  const posts = data as unknown as Entry[];
  if (!text) return posts;
  return posts.filter((post) => {
    const entries = post.content_translations;
    const matchingLocale = locale ? translationFor(entries, locale) : undefined;
    return (locale ? [matchingLocale] : entries).some((item) =>
      item && [item.title, item.excerpt, item.body].some((value) =>
        value?.toLowerCase().includes(text),
      ),
    );
  });
}
