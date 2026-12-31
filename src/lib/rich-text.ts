/**
 * Resume fields are stored as sanitized HTML (the preview is editable and can
 * bold or underline words). Form inputs work in plain text, so every value
 * crosses this bridge on the way in and out.
 */

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  nbsp: " ",
};

export function toPlainText(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<(div|p)[^>]*><br\s*\/?><\/\1>/gi, "<$1></$1>")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/^<(div|p|li|ul|ol)\b[^>]*>/i, "")
    .replace(/<(div|p|li)\b[^>]*>/gi, "\n")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name: string) => ENTITIES[name])
    .replace(/\u00a0/g, " ");
}

/** Newlines are kept as-is: the templates render these blocks with pre-wrap. */
export function fromPlainText(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
