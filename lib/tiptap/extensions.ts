import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import type { Extensions } from "@tiptap/core";

/** Shared TipTap schema for admin editor and server HTML export. */
export function getRichTextExtensions(placeholder?: string): Extensions {
  const extensions: Extensions = [
    StarterKit.configure({
      blockquote: false,
      code: false,
      codeBlock: false,
      horizontalRule: false,
      heading: { levels: [2, 3] },
    }),
    Underline,
    Highlight.configure({ multicolor: false }),
  ];

  if (placeholder) {
    extensions.push(
      Placeholder.configure({
        placeholder,
        emptyEditorClass: "is-editor-empty",
      }),
    );
  }

  return extensions;
}
