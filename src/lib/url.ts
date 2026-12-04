/**
 * Turns a link into one standard form so the same page is not shared twice:
 * trims it, lower-cases the scheme and host, drops any #hash and a trailing "/".
 * Returns null when the text is not a valid http(s) URL.
 *   "https://Example.com/docs/#intro" → "https://example.com/docs"
 */
export function normalizeUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  // URL already lower-cases the scheme and host; we drop the login part, hash and trailing slashes.
  const path = url.pathname.replace(/\/+$/, "");
  return `${url.protocol}//${url.host}${path}${url.search}`;
}

/** "Web Development & APIs" → "web-development-and-apis" (same rule as prisma/seed.ts). */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
