import type { Language } from "./database.types";

export function translationRows<Field extends string>(
  value: unknown,
  columns: readonly Field[],
): (Record<Field, string> & { language: Language })[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 2) return null;

  const languages = new Set<Language>();
  const rows: (Record<Field, string> & { language: Language })[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const { language } = item;
    if ((language !== "en" && language !== "mm") || languages.has(language)) return null;
    if (columns.some(column => typeof item[column] !== "string")) return null;

    languages.add(language);
    const text = Object.fromEntries(columns.map(column => [column, item[column]])) as Record<Field, string>;
    rows.push({ ...text, language });
  }
  return rows;
}
