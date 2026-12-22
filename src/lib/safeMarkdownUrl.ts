/**
 * Markdown URL protocol whitelist (PR-C platform hardening).
 *
 * Use as `<ReactMarkdown urlTransform={safeMarkdownUrlTransform}>` so that every
 * `href` / `src` emitted from Markdown is restricted to:
 *   - http: / https: / mailto:
 *   - same-page anchors (`#section`)
 *   - relative URLs (`/blog/x`, `./x`, `../x`, `?q=1`, `foo/bar`)
 *
 * Everything else (javascript:, data:, vbscript:, file:, blob:, ...) is replaced
 * with an empty string, which react-markdown renders as a non-navigable link.
 */
const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

export function isSafeMarkdownUrl(raw: string | null | undefined): boolean {
  if (typeof raw !== "string") return false;
  // Decode HTML numeric/named colons & whitespace entities before scheme checks
  // so obfuscations like "javascript&#58;alert(1)" or "javascript&#x3a;..." are blocked.
  const entityDecoded = raw
    .replace(/&#0*58;?/gi, ":")
    .replace(/&#x0*3a;?/gi, ":")
    .replace(/&colon;/gi, ":");
  // Strip ASCII control chars / whitespace browsers ignore inside schemes ("java\nscript:").
  // eslint-disable-next-line no-control-regex
  const url = entityDecoded.replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  if (!url) return false;

  // Anchors, root-relative, protocol-relative is NOT allowed (could point anywhere w/o scheme check).
  if (url.startsWith("#")) return true;
  if (url.startsWith("//")) return false;
  if (url.startsWith("/") || url.startsWith("./") || url.startsWith("../") || url.startsWith("?")) {
    return true;
  }

  const colon = url.indexOf(":");
  if (colon === -1) return true; // bare relative path, e.g. "foo/bar"

  // A ":" appearing after "/", "?" or "#" belongs to the path/query, not a scheme.
  const firstDelimiter = url.search(/[/?#]/);
  if (firstDelimiter !== -1 && firstDelimiter < colon) return true;

  return ALLOWED_PROTOCOLS.has(`${url.slice(0, colon).toLowerCase()}:`);
}

export function safeMarkdownUrlTransform(url: string): string {
  return isSafeMarkdownUrl(url) ? url : "";
}

/** Strict http(s) check for `window.open` / external navigation (no mailto / relative). */
export function isSafeExternalHttpUrl(raw: string | null | undefined): boolean {
  if (typeof raw !== "string") return false;
  if (!isSafeMarkdownUrl(raw)) return false;
  return /^https?:\/\//i.test(raw.trim());
}

/** Open an external http(s) URL in a new tab; returns false when the URL is rejected. */
export function openSafeExternalUrl(raw: string): boolean {
  if (typeof window === "undefined") return false;
  if (!isSafeExternalHttpUrl(raw)) return false;
  window.open(raw.trim(), "_blank", "noopener,noreferrer");
  return true;
}
