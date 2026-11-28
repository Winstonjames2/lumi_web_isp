import sanitizeHtml from "sanitize-html";
import { isTipTapJsonBody, normalizeRichTextBody } from "@/lib/tiptap/document";

/** Tags allowed in editorial rich text (no scripts, links, or inline handlers). */
const CONTENT_ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "mark",
] as const;

/**
 * Sanitize rich content HTML before save, render, or upstream proxy.
 * Fully server-safe (no DOM, no jsdom).
 */
export function sanitizeContentHtml(dirty: string): string {
  const input = dirty?.trim() ?? "";
  if (!input) return "";

  const cleaned = sanitizeHtml(input, {
    allowedTags: [...CONTENT_ALLOWED_TAGS],
    allowedAttributes: {},
    disallowedTagsMode: "discard",
    allowedSchemes: [],
    allowProtocolRelative: false,
  });

  return cleaned.trim();
}

function sanitizeRichTextBodyField(body: string): string {
  const trimmed = body.trim();
  if (!trimmed || !isTipTapJsonBody(trimmed)) return "";
  return normalizeRichTextBody(trimmed);
}

function sanitizeEditorialFields(record: Record<string, unknown>) {
  if (typeof record.body === "string") {
    record.body = sanitizeRichTextBodyField(record.body);
  }

  if (Array.isArray(record.content_translations)) {
    for (const row of record.content_translations) {
      if (row && typeof row === "object") {
        sanitizeEditorialFields(row as Record<string, unknown>);
      }
    }
  }
}

function sanitizeManualFields(record: Record<string, unknown>) {
  if (!Array.isArray(record.manual)) return;

  for (const row of record.manual) {
    if (!row || typeof row !== "object") continue;

    const manual = row as Record<string, unknown>;

    if (typeof manual.body === "string") {
      manual.body = sanitizeRichTextBodyField(manual.body);
    }
  }
}

/**
 * Sanitize JSON request bodies for admin content/product writes in the BFF proxy.
 */
export function sanitizeRichTextRequestBody(bodyText: string): string {
  try {
    const parsed = JSON.parse(bodyText) as unknown;

    if (!parsed || typeof parsed !== "object") return bodyText;

    const record = parsed as Record<string, unknown>;

    sanitizeEditorialFields(record);
    sanitizeManualFields(record);

    return JSON.stringify(record);
  } catch {
    return bodyText;
  }
}
