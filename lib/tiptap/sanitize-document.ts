import type { JSONContent } from "@tiptap/core";

const ALLOWED_NODES = new Set([
  "doc",
  "paragraph",
  "text",
  "heading",
  "bulletList",
  "orderedList",
  "listItem",
  "hardBreak",
]);

const ALLOWED_MARKS = new Set(["bold", "italic", "underline", "highlight"]);

const ALLOWED_HEADING_LEVELS = new Set([2, 3]);

function sanitizeMarks(
  marks: unknown,
): Array<{ type: string; attrs?: Record<string, unknown> }> {
  if (!Array.isArray(marks)) return [];
  const out: Array<{ type: string; attrs?: Record<string, unknown> }> = [];
  for (const mark of marks) {
    if (!mark || typeof mark !== "object") continue;
    const type = String((mark as { type?: unknown }).type ?? "");
    if (!ALLOWED_MARKS.has(type)) continue;
    out.push({ type });
  }
  return out;
}

function sanitizeNode(node: unknown): JSONContent | null {
  if (!node || typeof node !== "object") return null;
  const record = node as Record<string, unknown>;
  const type = String(record.type ?? "");

  if (type === "text") {
    const text = typeof record.text === "string" ? record.text : "";
    const marks = sanitizeMarks(record.marks);
    if (!text) return null;
    return marks.length > 0 ? { type: "text", text, marks } : { type: "text", text };
  }

  if (!ALLOWED_NODES.has(type)) return null;

  if (type === "heading") {
    const level = Number((record.attrs as { level?: unknown } | undefined)?.level);
    if (!ALLOWED_HEADING_LEVELS.has(level)) return null;
    const content = sanitizeNodes(record.content);
    if (content.length === 0) return null;
    return { type: "heading", attrs: { level }, content };
  }

  if (type === "hardBreak") {
    return { type: "hardBreak" };
  }

  const content = sanitizeNodes(record.content);
  if (type !== "doc" && content.length === 0) return null;

  if (type === "doc") {
    return { type: "doc", content };
  }

  return { type, content };
}

function sanitizeNodes(nodes: unknown): JSONContent[] {
  if (!Array.isArray(nodes)) return [];
  const out: JSONContent[] = [];
  for (const node of nodes) {
    const safe = sanitizeNode(node);
    if (safe) out.push(safe);
  }
  return out;
}

export function emptyRichTextDocument(): JSONContent {
  return { type: "doc", content: [] };
}

/** Whitelist ProseMirror JSON nodes and marks before persistence. */
export function sanitizeRichTextDocument(input: unknown): JSONContent {
  const safe = sanitizeNode(input);
  if (safe?.type === "doc") return safe;
  return emptyRichTextDocument();
}
