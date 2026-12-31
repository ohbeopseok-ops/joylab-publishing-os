// SEO title helpers — keep exactly one brand suffix ("| JoyLab") on page titles.
// 2026-12-31: articles repeatedly appended "| JoyLab" on top of a seoTitle that
// already carried the suffix ("| JoyLab | JoyLab"). Both the data and the
// template are guarded here so the duplicate cannot come back.

export const SITE_BRAND = 'JoyLab';

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Matches one or more trailing brand suffixes: "| JoyLab", "| JoyLab Books", "｜JoyLab".
const trailingSuffix = (brand) =>
  new RegExp(`(?:\\s*[|｜]\\s*${escapeRegExp(brand)}(?:\\s+Books)?)+\\s*$`, 'i');

/** Strips every trailing "| JoyLab" (or "| JoyLab Books") suffix from a title. */
export function stripBrandSuffix(title, brand = SITE_BRAND) {
  return String(title ?? '').replace(trailingSuffix(brand), '').trim();
}

/** Builds a page title with the brand suffix appended exactly once. */
export function withBrandSuffix(title, brand = SITE_BRAND) {
  const base = stripBrandSuffix(title, brand);
  return base ? `${base} | ${brand}` : brand;
}

/** Collapses repeated trailing brand suffixes ("A | JoyLab | JoyLab" -> "A | JoyLab"). */
export function collapseBrandSuffix(title, brand = SITE_BRAND) {
  const raw = String(title ?? '').trim();
  const base = stripBrandSuffix(raw, brand);
  if (!base) return raw || brand;
  if (base === raw) return raw;
  // Keep the first suffix exactly as written ("| JoyLab", "| JoyLab Books", "｜JoyLab").
  const first = raw
    .slice(base.length)
    .match(new RegExp(`^\\s*([|｜]\\s*${escapeRegExp(brand)}(?:\\s+Books)?)`, 'i'))?.[1];
  return first ? `${base} ${first.trim()}` : `${base} | ${brand}`;
}
