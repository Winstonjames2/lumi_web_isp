import { richTextBodyToSafeHtml } from "@/lib/tiptap/render";
import { isTipTapJsonBody } from "@/lib/tiptap/document";

type TiptapContentProps = {
  body: string;
  className?: string;
};

/** Render stored TipTap JSON as safe HTML. */
export function TiptapContent({ body, className = "content-prose" }: TiptapContentProps) {
  const trimmed = body?.trim() ?? "";
  if (!isTipTapJsonBody(trimmed)) return null;

  const html = richTextBodyToSafeHtml(trimmed);
  if (!html) return null;

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
