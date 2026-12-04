/**
 * The persisted value contract for RichTextEditor: a TipTap/ProseMirror JSON
 * document, never an HTML string. Forms can use this as their default value.
 */
export const emptyRichTextDocument = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export function getRichTextDocument(value) {
  return value && typeof value === "object" ? value : emptyRichTextDocument;
}
