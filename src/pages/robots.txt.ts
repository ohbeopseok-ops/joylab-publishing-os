export const prerender = true;

// robots.txt for aijoylab.kr (SEO cleanup 2026-12-31).
// NOTE: Cloudflare prepends its "Cloudflare Managed content" block (Content-Signal +
// AI crawler rules, including GoogleOther) in front of this file at the edge. That block
// is a Cloudflare dashboard setting and cannot be changed from this repository.
// Keep this file as one "User-agent: *" group appended after the managed block so that
// search crawlers (Googlebot, Bingbot, Yeti, ...) stay allowed while all AI crawler rules
// stay governed by the Cloudflare setting.
export function GET({ site }: { site: URL }) {
  const origin = site?.origin ?? 'https://aijoylab.kr';
  const body = [
    'User-agent: *',
    'Allow: /',
    '# Internal ops/distribution pages and the analytics worker endpoint are not content.',
    'Disallow: /ops/',
    'Disallow: /__analytics/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
