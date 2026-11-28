import { insightColumns, manualColumns } from "./catalogue";
import { databaseFailure, failure, json, pick, type Fields } from "./responses";
import type { Database } from "./server";
import { translationRows } from "./translation-rows";

const translationFields = ["title", "excerpt", "body"] as const;

export async function adminEditorial(
  db: Database,
  tableName: "manuals" | "insights",
  method: string,
  id: number | null,
  fields: Fields,
  authorName: string,
) {
  const table = db.from(tableName);
  const manual = tableName === "manuals";
  const columns = manual ? manualColumns : insightColumns;
  if (method === "GET") {
    const result = await table.select(columns).order("id", { ascending: false });
    return result.error ? databaseFailure(result.error) : json(result.data);
  }

  const archive = method === "DELETE";
  const rows = translationRows(archive ? undefined : fields.content_translations, translationFields);
  if (!rows) return failure("Provide one translation per language, in English or Burmese.", 400);

  const data: Fields = archive ? { is_published: false } : pick(fields, [
    "slug", "is_published", manual ? "product" : "image_url",
  ]);
  if (!archive) {
    if (!manual && fields.product != null) {
      return failure("Clear the ERP product for this insight.", 400);
    }
    if (manual && (!id || "product" in data)
      && (typeof data.product !== "number" || !Number.isSafeInteger(data.product) || data.product < 1)) {
      return failure("Select an ERP product for this manual.", 400);
    }
    if ("image_url" in fields) {
      if (manual) return failure("Cover image URLs belong to Insights.", 400);
      if (fields.image_url === null || (typeof fields.image_url === "string" && !fields.image_url.trim())) {
        data.image_url = null;
      } else {
        try {
          const address = typeof fields.image_url === "string" ? fields.image_url.trim() : "";
          const url = new URL(address);
          if (!/^https:\/\//i.test(address) || url.username || url.password || url.href.length > 2048) {
            return failure("Enter a direct HTTPS image URL.", 400);
          }
          data.image_url = url.href;
        } catch {
          return failure("Enter a direct HTTPS image URL.", 400);
        }
      }
    }
  }

  const publish = data.is_published === true;
  if (publish) {
    // Save translations before exposing a newly published entry.
    delete data.is_published;
  } else if (data.is_published === false) {
    data.published_at = null;
    data.author_name = authorName;
  }

  const saved = !id
    ? await table.insert({ ...data, is_published: false, author_name: authorName }).select("id").single()
    : await (Object.keys(data).length ? table.update(data) : table)
      .select("id").eq("id", id).single();
  if (saved.error) return databaseFailure(saved.error);
  const parentId = saved.data.id as number;

  if (rows.length) {
    const parent = manual ? "manual" : "insight";
    const result = await db.from("content_translations").upsert(
      rows.map(row => ({ ...row, [parent]: parentId })),
      { onConflict: parent + ",language" },
    );
    if (result.error) {
      return id ? databaseFailure(result.error)
        : failure("The draft was created. Reopen it to save the translations.", 502);
    }
  }

  const result = publish
    ? await table.update({ is_published: true, published_at: new Date().toISOString(), author_name: authorName })
      .eq("id", parentId).select(columns).single()
    : await table.select(columns).eq("id", parentId).single();
  return result.error ? databaseFailure(result.error) : json(result.data, id ? 200 : 201);
}
