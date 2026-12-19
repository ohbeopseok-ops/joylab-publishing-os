import { latestYoutube } from './youtube-feed.js';
const securityHeaders = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
};

const analyticsContracts = {
  contact_view: { targets: new Set(['contact']), placements: new Set(['page']) },
  social_click: { targets: new Set(['naver', 'threads', 'instagram', 'linkedin', 'x', 'youtube', 'investment-blog']), placements: new Set(['footer', 'contact', 'about']) },
  article_contact_click: { targets: new Set(['generic', 'investing', 'ai-productivity', 'growth-leadership']), placements: new Set(['article']) },
  footer_contact_click: { targets: new Set(['contact']), placements: new Set(['footer']) },
  contact_mail_click: { targets: new Set(['mail']), placements: new Set(['contact']) },
  contact_copy_click: { targets: new Set(['copy']), placements: new Set(['contact']) },
  smoke_test: { targets: new Set(['deploy']), placements: new Set(['production_smoke']) },
  article_view: { targetPattern: /^[A-Za-z0-9_-]{1,100}$/, placements: new Set(['article_page']) },
  article_dwell_60: { targetPattern: /^[A-Za-z0-9_-]{1,100}$/, placements: new Set(['article_page']) },
  article_read_50: { targetPattern: /^[A-Za-z0-9_-]{1,100}$/, placements: new Set(['article_page']) },
  article_read_90: { targetPattern: /^[A-Za-z0-9_-]{1,100}$/, placements: new Set(['article_page']) },
  article_exit: { targetPattern: /^[A-Za-z0-9_-]{1,100}$/, placements: new Set(['early_exit', 'normal_exit']) },
  article_cls: { targetPattern: /^(?:0|[0-9]+\.[0-9]{3})$/, placements: new Set(['article_page']) },
  article_cls_v2: { targetPattern: /^(?:0|[0-9]+\.[0-9]{3})$/, placements: new Set(['article_page']) },
  article_internal_link_click: { targetPattern: /^\/articles\/[A-Za-z0-9_-]{1,100}\/?$/, placements: new Set(['article_body', 'related_research', 'guide_cta']) },
  guide_view: { targetPattern: /^[A-Za-z0-9_\/-]{1,120}$/, placements: new Set(['guide_page']) },
  guide_read_50: { targetPattern: /^[A-Za-z0-9_\/-]{1,120}$/, placements: new Set(['guide_page']) },
  guide_read_90: { targetPattern: /^[A-Za-z0-9_\/-]{1,120}$/, placements: new Set(['guide_page']) },
  guide_cta_click: { targetPattern: /^\/(?:articles|guides|books)\/[A-Za-z0-9가-힣_./-]{1,160}$/, placements: new Set(['guide_page']) },
  guide_exit: { targetPattern: /^[A-Za-z0-9_\/-]{1,120}$/, placements: new Set(['early_exit', 'normal_exit']) },
  guide_cls_v2: { targetPattern: /^(?:0|[0-9]+\.[0-9]{3})$/, placements: new Set(['guide_page']) },
  home_section_impression: { targets: new Set(['editorial', 'major', 'latest', 'books', 'guide']), placements: new Set(['home']) },
  home_section_click: { targetPattern: /^(?:[A-Za-z0-9가-힣_-]{1,120}|\/guides\/[A-Za-z0-9_-]{1,100}\/?$)$/, placements: new Set(['editorial', 'major', 'latest', 'books', 'guide']) },
  book_preview_start: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_hero', 'book_hero_v2', 'book_toc_v2', 'book_closing_v2', 'book_footer']) },
  book_release_open: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_hero_v2', 'book_tabs', 'book_closing_v2']) },
  book_interactive_open: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_hero_v2', 'book_tabs', 'book_closing_v2']) },
  book_mindmap_open: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_hero_v2', 'book_tabs']) },
  book_related_research_click: { targetPattern: /^[A-Za-z0-9_-]{1,120}$/, placementPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/ },
  book_landing_view: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_landing']) },
  book_landing_read_50: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_landing']) },
  book_landing_read_90: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_landing']) },
  book_landing_cta_click: { targetPattern: /^\/(?:books|articles|guides)\/[A-Za-z0-9가-힣_./-]{1,160}$/, placements: new Set(['book_landing']) },
  book_landing_exit: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['early_exit', 'normal_exit']) },
  book_landing_cls_v2: { targetPattern: /^(?:0|[0-9]+\.[0-9]{3})$/, placements: new Set(['book_landing']) },
  book_reader_view: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_reader']) },
  book_read_25: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_reader']) },
  book_read_50: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_reader']) },
  book_read_75: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_reader']) },
  book_read_100: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_reader']) },
  book_purchase_cta_click: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['book_hero_v2', 'book_lockwall', 'book_closing_v2']) },
  book_reader_progress_25: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['web_reader']) },
  book_reader_progress_50: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['web_reader']) },
  book_reader_progress_75: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['web_reader']) },
  book_reader_complete: { targetPattern: /^[A-Za-z0-9가-힣_-]{1,120}$/, placements: new Set(['web_reader']) },
  book_chapter_complete: { targetPattern: /^[A-Za-z0-9가-힣_:-]{1,160}$/, placements: new Set(['interactive_book']) },
  book_chapter_bookmark: { targetPattern: /^[A-Za-z0-9가-힣_:-]{1,160}$/, placements: new Set(['interactive_book']) },
  book_interaction_check: { targetPattern: /^[A-Za-z0-9가-힣_:-]{1,160}$/, placements: new Set(['interactive_book']) },
  book_interaction_choice: { targetPattern: /^[A-Za-z0-9가-힣_:-]{1,160}$/, placements: new Set(['interactive_book']) },
  book_interaction_action: { targetPattern: /^[A-Za-z0-9가-힣_:-]{1,160}$/, placements: new Set(['interactive_book']) },
  search_query: { targetPattern: /^[-A-Za-z0-9가-힣ㄱ-ㅎㅏ-ㅣ·._ ]{2,60}$/, placements: new Set(['search_page']) },
  search_result_click: { targetPattern: /^\/(?:articles|guides)\/[A-Za-z0-9_-]{1,120}\/?$/, placements: new Set(['search_page']) },
  web_vital: { targets: new Set(['lcp','cls','inp']), placements: new Set(['mobile','tablet','desktop']) }
};

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function analyticsResponse(status) {
  return withSecurityHeaders(new Response(null, {
    status,
    headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' }
  }));
}

function normalizePath(value) {
  const path = String(value ?? '').trim();
  if (!path.startsWith('/') || path.length > 180) return '/';
  return /^\/[A-Za-z0-9/_-]*$/.test(path) ? path : '/';
}

function matchesContract(contract, target, placement) {
  if (!contract) return false;
  if (contract.placements && !contract.placements.has(placement)) return false;
  if (contract.placementPattern && !contract.placementPattern.test(placement)) return false;
  if (!contract.placements && !contract.placementPattern) return false;
  if (contract.targets) return contract.targets.has(target);
  if (contract.targetPattern) return contract.targetPattern.test(target);
  return false;
}

async function collectAnalyticsEvent(request, env) {
  if (request.method !== 'POST') return analyticsResponse(405);

  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') return analyticsResponse(403);

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > 2048) return analyticsResponse(413);

  const raw = await request.text();
  if (!raw || raw.length > 2048) return analyticsResponse(400);

  let payload;
  try { payload = JSON.parse(raw); } catch { return analyticsResponse(400); }

  const event = String(payload?.event ?? '').trim();
  const target = String(payload?.target ?? '').trim();
  const placement = String(payload?.placement ?? '').trim();
  const contract = analyticsContracts[event];

  if (!matchesContract(contract, target, placement)) return analyticsResponse(400);
  if (!env.JOYLAB_ANALYTICS?.writeDataPoint) return analyticsResponse(503);

  let numericValue=1;
  if(event==='web_vital'){
    numericValue=Number(payload?.value);
    const valid=(target==='lcp'&&numericValue>=0&&numericValue<=120000)||
      (target==='cls'&&numericValue>=0&&numericValue<=10)||
      (target==='inp'&&numericValue>=0&&numericValue<=120000);
    if(!valid) return analyticsResponse(400);
  }

  try {
    env.JOYLAB_ANALYTICS.writeDataPoint({
      indexes: [event],
      blobs: [event, target, placement, normalizePath(payload?.path)],
      doubles: [numericValue]
    });
  } catch {
    return analyticsResponse(503);
  }

  return analyticsResponse(204);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === 'www.aijoylab.kr') {
      url.protocol = 'https:';
      url.hostname = 'aijoylab.kr';
      return withSecurityHeaders(new Response(null, { status: 301, headers: { Location: url.toString() } }));
    }

    if (url.pathname === '/index.html') {
      const canonical = new URL('https://aijoylab.kr/');
      return withSecurityHeaders(new Response(null, { status: 301, headers: { Location: canonical.toString() } }));
    }

    if (url.pathname === '/__media/latest.json') return withSecurityHeaders(await latestYoutube(request, caches.default));

    if (url.pathname === '/__analytics/event') return collectAnalyticsEvent(request, env);

    const response = await env.ASSETS.fetch(request);
    return withSecurityHeaders(response);
  }
};
