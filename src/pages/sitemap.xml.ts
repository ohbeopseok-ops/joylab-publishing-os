import { getCollection } from 'astro:content';

export const prerender = true;

function xmlEscape(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeLastmod(value: unknown) {
  if (!(value instanceof Date) || Number.isNaN(value.valueOf())) return undefined;
  const now = new Date();
  if (value.getTime() > now.getTime()) return undefined;
  return value.toISOString().slice(0, 10);
}

export async function GET({ site }: { site: URL }) {
  const origin = site?.origin ?? 'https://aijoylab.kr';
  const articles = (await getCollection('articles'))
    .filter((article) => !article.data.draft);
  // AdSense 정리 (2026-12-29): 미리보기 전용 책 랜딩은 noindex,follow(책 페이지 참조)이므로 sitemap에서 제외한다.
  const books = (await getCollection('books'))
    .filter((book) => !book.data.draft && book.data.access === 'full');

  const staticPaths = [
    '/',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/advertising-disclosure',
    '/articles',
    // '/briefing'은 시황 데이터가 채워지기 전까지 noindex,follow라 sitemap에서 제외한다. '/briefing/etf'는 완성 가이드라 포함한다.
    '/briefing/etf',
    '/briefing/videos',
    '/briefing/radar',
    '/research-map',
    '/guides/investing',
    '/guides/financials-value-up',
    '/guides/ai-productivity',
    '/guides/customer-center-ax',
    '/guides/customer-center-ax/playbook',
    '/guides/codex',
    '/guides/ai-economics',
    '/guides/ai-infrastructure',
    '/guides/ai-capex-map',
    '/guides/ai-data-center-network',
    '/guides/how-internet-connects-the-world',
    '/guides/ai-security',
    '/guides/ai-standards',
    '/guides/growth-leadership',
    '/guides/growth-leadership/literature',
    '/guides/growth-leadership/literature/old-man-and-the-sea',
    '/guides/growth-leadership/literature/little-prince',
    '/guides/growth-leadership/literature/demian',
    '/guides/growth-leadership/literature/metamorphosis',
    '/guides/growth-leadership/literature/animal-farm',
    '/guides/growth-leadership/literature/1984',
    '/guides/growth-leadership/literature/the-stranger',
    '/guides/growth-leadership/literature/les-miserables',
    '/guides/growth-leadership/literature/lord-of-the-flies',
    '/guides/growth-leadership/literature/crime-and-punishment',
    '/guides/growth-leadership/literature/hamlet',
    '/guides/growth-leadership/literature/antigone',
    '/guides/growth-leadership/literature/othello',
    '/guides/growth-leadership/literature/jonathan-livingston-seagull',
    '/guides/growth-leadership/literature/our-twisted-hero',
    '/guides/growth-leadership/literature/moby-dick',
    '/guides/growth-leadership/literature/brothers-karamazov',
    '/guides/growth-leadership/literature/the-plague',
    '/guides/growth-leadership/literature/human-condition',
    '/guides/growth-leadership/literature/king-lear',
    '/guides/growth-leadership/literature/framework',
    '/guides/growth-leadership/playbook/performance-coaching',
    '/guides/semiconductor-investing',
    '/guides/ai-component-infrastructure',
    '/guides/ai-inference-memory',
    '/guides/ai-power',
    '/guides/ai-power-infrastructure',
    '/guides/shipbuilding',
    '/guides/us-rates',
    '/guides/living-research',
    '/books'
  ];

  const canonicalLoc = (pathname: string) => new URL(pathname, origin).toString();

  const latestContentDate = [...articles, ...books]
    .map((item) => (item.data as any).updatedAt ?? item.data.publishedAt)
    .filter((value) => value instanceof Date && !Number.isNaN(value.valueOf()))
    .sort((a, b) => b.valueOf() - a.valueOf())[0];
  const siteLastmod = safeLastmod(latestContentDate);
  const policyLastmod = '2026-12-19';
  const policyPaths = new Set(['/privacy', '/terms', '/advertising-disclosure', '/contact']);
  // Only collection-driven listing pages inherit the latest content date.
  // Other static pages omit lastmod until they track their own changes.
  const listingPaths = new Set(['/', '/articles', '/books']);

  const entries = [
    ...staticPaths.map((pathname) => ({
      loc: canonicalLoc(pathname),
      lastmod: policyPaths.has(pathname) ? policyLastmod : listingPaths.has(pathname) ? siteLastmod : undefined
    })),
    ...books.map((book) => ({
      loc: canonicalLoc(`/books/${book.id}`),
      lastmod: safeLastmod((book.data as any).updatedAt ?? book.data.publishedAt)
    })),
    ...articles.map((article) => ({
      loc: canonicalLoc(`/articles/${article.id.replace(/\.mdx?$/, '')}`),
      lastmod: safeLastmod((article.data as any).updatedAt ?? article.data.publishedAt)
    }))
  ];

  const unique = Array.from(new Map(entries.map((entry) => [entry.loc, entry])).values());

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${unique
    .map((entry) => {
      const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : '';
      return `  <url><loc>${xmlEscape(entry.loc)}</loc>${lastmod}</url>`;
    })
    .join('\n')}\n</urlset>`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
}
