/** Public site origin for canonicals, sitemap, and JSON-LD. */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";
  return raw.replace(/\/$/, "");
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  if (!path || path === "/") return `${base}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  // Static files must not get a trailing slash (serve/CF would 404).
  if (/\.[a-z0-9]+$/i.test(normalized)) {
    return `${base}${normalized}`;
  }
  const withSlash = normalized.endsWith("/") ? normalized : `${normalized}/`;
  return `${base}${withSlash}`;
}

export function linePageTitle(lineName: string): string {
  return `${lineName} Cruise Injury Claim Deadline: Notice, Suit, Court | Cruise Claim Deadline Checker`;
}

export function linePageDescription(lineName: string): string {
  return `Notice, suit-filing, and court terms from the ${lineName} ticket contract, with the clause quote and version. Information only, not legal advice.`;
}
