const BLOCKED_TAGS = [
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "option",
  "link",
  "meta",
  "base",
  "svg",
  "math",
];

/**
 * Defense-in-depth for backend-rendered blog HTML. The backend is the trusted
 * source for content_html, but active content should never be able to execute
 * in the storefront origin.
 */
export function sanitizeBlogHtml(html: string): string {
  let clean = html;

  for (const tag of BLOCKED_TAGS) {
    const paired = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, "gi");
    const selfClosing = new RegExp(`<${tag}\\b[^>]*\\/?>`, "gi");
    clean = clean.replace(paired, "").replace(selfClosing, "");
  }

  // Remove inline event handlers and srcdoc attributes.
  clean = clean.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  clean = clean.replace(/\s+srcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  // Neutralize script-capable URL schemes in attributes.
  clean = clean.replace(
    /\s(href|src|xlink:href|poster)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi,
    ' $1="#"',
  );

  return clean;
}
