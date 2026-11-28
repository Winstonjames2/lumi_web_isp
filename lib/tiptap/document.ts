import type { JSONContent } from "@tiptap/core";
import {
  emptyRichTextDocument,
  sanitizeRichTextDocument,
} from "@/lib/tiptap/sanitize-document";

export function isTipTapJsonBody(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed.startsWith("{")) return false;
  try {
    const parsed = JSON.parse(trimmed) as { type?: string };
    return parsed?.type === "doc";
  } catch {
    return false;
  }
}

/** Parse stored TipTap JSON into a safe document. */
export function parseBodyToDocument(body: string): JSONContent {
  const trimmed = body?.trim() ?? "";
  if (!isTipTapJsonBody(trimmed)) return emptyRichTextDocument();

  try {
    return sanitizeRichTextDocument(JSON.parse(trimmed));
  } catch {
    return emptyRichTextDocument();
  }
}

export function stringifyRichTextDocument(doc: JSONContent): string {
  const safe = sanitizeRichTextDocument(doc);
  if (isRichTextDocumentEmpty(safe)) return "";
  return JSON.stringify(safe);
}

/** Normalize body to the JSON string stored in the API. */
export function normalizeRichTextBody(body: string): string {
  return stringifyRichTextDocument(parseBodyToDocument(body));
}

export function isRichTextDocumentEmpty(doc: JSONContent): boolean {
  return richTextDocumentToPlainText(doc).length === 0;
}

export function isRichTextEmpty(body: string): boolean {
  if (!body?.trim()) return true;
  if (!isTipTapJsonBody(body)) return true;
  try {
    return isRichTextDocumentEmpty(sanitizeRichTextDocument(JSON.parse(body)));
  } catch {
    return true;
  }
}

export function richTextDocumentToPlainText(doc: JSONContent): string {
  const chunks: string[] = [];

  function walk(node: JSONContent) {
    if (node.type === "text" && node.text) {
      chunks.push(node.text);
      return;
    }
    if (node.type === "hardBreak") {
      chunks.push("\n");
      return;
    }
    if (Array.isArray(node.content)) {
      for (const child of node.content) walk(child);
      if (node.type === "paragraph" || node.type === "heading") {
        chunks.push("\n\n");
      }
    }
  }

  if (Array.isArray(doc.content)) {
    for (const child of doc.content) walk(child);
  }

  return chunks.join("").replace(/\n{3,}/g, "\n\n").trim();
}

export function richTextBodyToPlainText(body: string): string {
  if (!isTipTapJsonBody(body)) return "";
  return richTextDocumentToPlainText(parseBodyToDocument(body));
}
