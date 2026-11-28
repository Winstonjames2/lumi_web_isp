import { generateHTML } from "@tiptap/html";
import { getRichTextExtensions } from "@/lib/tiptap/extensions";
import { isTipTapJsonBody, parseBodyToDocument } from "@/lib/tiptap/document";
import { sanitizeContentHtml } from "@/lib/sanitize-html";

/** Convert stored TipTap JSON to sanitized HTML for public pages. */
export function richTextBodyToSafeHtml(body: string): string {
  if (!isTipTapJsonBody(body)) return "";
  const doc = parseBodyToDocument(body);
  const html = generateHTML(doc, getRichTextExtensions());
  return sanitizeContentHtml(html);
}
