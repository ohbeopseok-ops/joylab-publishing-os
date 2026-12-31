import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';

const ORIGIN = 'https://aijoylab.kr';
const PILOT = [
  '/articles/what-is-hbm', '/articles/korea-shipbuilding-companies-compare',
  '/articles/aside-vs-chatgpt-work-vs-playwright', '/articles/codex-non-developer-automation-10',
  '/articles/china-semiconductor-equipment-localization', '/articles/optical-dsp-lpo-lro-1-6t',
  '/articles/semiconductor-cycle', '/articles/bess-ups-bbu-data-center',
  '/articles/foreign-investor-flow', '/articles/hbm3e-hbm4-zhbm',
  '/articles/samsung-vs-sk-hynix-ai-memory', '/articles/codex-automation-gold-cases-5',
  '/guides/semiconductor-investing', '/guides/ai-economics', '/guides/ai-infrastructure',
  '/guides/shipbuilding', '/guides/codex', '/guides/ai-power', '/research-map', '/about'
];
const decode = s => String(s ?? '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (m, v) => {
  if (v[0] !== '#') return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[v.toLowerCase()] ?? m;
  const n = v[1].toLowerCase() === 'x' ? parseInt(v.slice(2),16) : Number(v.slice(1));
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
const clean = s => decode(String(s ?? '').replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ').replace(/<!--[^]*?-->/g,' ').replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
const opening = tag => new RegExp(`<${tag}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi');
function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4]);
  return out;
}
const tags = (html, tag) => [...html.matchAll(opening(tag))].map(m => attrs(m[0]));
const bodies = (html, tag) => [...html.matchAll(new RegExp(`<${tag}\\b(?:[^>"']|"[^"]*"|'[^']*')*>([\\s\\S]*?)<\\/${tag}\\s*>`, 'gi'))].map(m => m[1]);
const key = s => clean(s).toLowerCase().normalize('NFKC');
function pathOf(value, base = ORIGIN) {
  try { const u = new URL(value, base); return u.origin === ORIGIN ? u.pathname.replace(/\/$/, '') || '/' : null; } catch { return null; }
}
function pageFile(dist, route) {
  const segments = route.split('/').filter(Boolean).map(decodeURIComponent);
  if (segments.some(s => s === '.' || s === '..' || /[/\\\0]/.test(s))) throw new Error(`Unsafe sitemap path: ${route}`);
  return path.join(dist, ...segments, 'index.html');
}
function inspect(html, route) {
  const head = bodies(html,'head')[0] ?? '';
  const body = (bodies(html,'body')[0] ?? html).replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ').replace(/<!--[^]*?-->/g,' ');
  const main = bodies(body,'main')[0] ?? body;
  const editorial = main.replace(/<(nav|footer|aside)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ');
  const meta = tags(head,'meta');
  const values = name => meta.filter(m => m.name?.toLowerCase() === name).map(m => m.content ?? '');
  const canonical = tags(head,'link').filter(x => x.rel?.toLowerCase().split(/\s+/).includes('canonical')).map(x => x.href ?? '');
  const titles = bodies(head,'title').map(clean);
  const h1 = bodies(body,'h1').map(clean).filter(Boolean);
  const descriptions = values('description').map(clean);
  const robots = [...values('robots'), ...values('googlebot')];
  const links = tags(body,'a').map(a => a.href).filter(Boolean);
  const editorialLinks = tags(editorial,'a').map(a => a.href).filter(Boolean);
  const internal = [...new Set(links.map(h => pathOf(h, ORIGIN + route)).filter(h => h && h !== route))];
  const external = [...new Set(editorialLinks.flatMap(h => {
    try { const u = new URL(h,ORIGIN + route); return u.protocol.match(/^https?:$/) && u.origin !== ORIGIN ? [u.hostname] : []; } catch { return []; }
  }))];
  const headings = [...bodies(editorial,'h2'), ...bodies(editorial,'h3')].map(clean);
  const firstParagraphs = bodies(editorial,'p').map(clean).filter(Boolean).slice(0,3);
  const schemaTypes = [];
  const getTypes = obj => { if (!obj || typeof obj !== 'object') return; if (Array.isArray(obj)) return obj.forEach(getTypes); if (obj['@type']) schemaTypes.push(...[obj['@type']].flat()); if(obj['@graph']) getTypes(obj['@graph']); };
  let invalidSchema = 0;
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (attrs(m[1]).type?.toLowerCase() !== 'application/ld+json') continue;
    try { getTypes(JSON.parse(m[2])); } catch { invalidSchema++; }
  }
  const defects = [];
  if (canonical.length !== 1 || canonical[0] !== ORIGIN + route) defects.push('canonical-mismatch-or-count');
  if (robots.some(v => /(?:^|[\s,;])(?:noindex|none)(?:$|[\s,;])/i.test(v))) defects.push('robots-noindex');
  if (titles.length !== 1 || !titles[0]) defects.push('missing-or-multiple-title');
  if (descriptions.length !== 1 || !descriptions[0]) defects.push('missing-or-multiple-description');
  if (!h1.length) defects.push('missing-h1');
  if (!clean(editorial)) defects.push('empty-body');
  const review = [];
  if (h1.length > 1) review.push('multiple-h1');
  if (/\|\s*JoyLab\s*\|\s*JoyLab\b/i.test(titles[0] ?? '')) defects.push('duplicate-brand-suffix');
  if (invalidSchema) review.push('invalid-json-ld');
  const article = route.startsWith('/articles/');
  if (article && !schemaTypes.includes('Article') && !schemaTypes.includes('BlogPosting') && !schemaTypes.includes('NewsArticle')) review.push('article-schema-not-detected');
  if (article && !external.length) review.push('external-evidence-link-not-detected');
  if (article && !headings.some(h => /출처|참고|1차 자료|sources?|references?/i.test(h))) review.push('source-section-not-detected');
  if (article && !headings.some(h => /핵심 답변|핵심 요약|한 줄 결론|요약|tl;dr|summary/i.test(h))) review.push('explicit-summary-heading-not-detected');
  return { route, title: titles[0] ?? '', description: descriptions[0] ?? '', h1, canonical, robots, characters: clean(editorial).length, internal, external, firstParagraphs, schemaTypes: [...new Set(schemaTypes)], defects, review };
}
function audit(dist, pilot = PILOT) {
  const blocks = [], pages = [];
  const sitemap = path.join(dist,'sitemap.xml');
  if (!fs.existsSync(sitemap)) return {blocks:['missing-sitemap'],pages};
  const locs = [...fs.readFileSync(sitemap,'utf8').matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => decode(m[1]));
  if (!locs.length) blocks.push('empty-sitemap');
  const routes = new Set();
  for (const loc of locs) {
    const route = pathOf(loc);
    if (!route || loc !== ORIGIN + route) { blocks.push(`invalid-sitemap-loc: ${loc}`); continue; }
    if (routes.has(route)) { blocks.push(`duplicate-sitemap-loc: ${route}`); continue; }
    routes.add(route);
    const file = pageFile(dist,route);
    if (!fs.existsSync(file)) { blocks.push(`missing-built-page: ${route}`); continue; }
    const row = inspect(fs.readFileSync(file,'utf8'),route);
    pages.push(row);
    // Canonical/indexing errors block any listed URL. Additional content contracts start with P0 only.
    const hard = row.defects.filter(d => pilot.includes(route) || ['canonical-mismatch-or-count','robots-noindex','duplicate-brand-suffix'].includes(d));
    for (const d of hard) blocks.push(`${route}: ${d}`);
  }
  for (const route of pilot) if (!routes.has(route)) blocks.push(`pilot-missing-from-sitemap: ${route}`);
  const robotsFile = path.join(dist,'robots.txt');
  if (!fs.existsSync(robotsFile)) blocks.push('missing-robots-txt');
  else if (!fs.readFileSync(robotsFile,'utf8').split(/\r?\n/).some(l => l.trim() === `Sitemap: ${ORIGIN}/sitemap.xml`)) blocks.push('robots-sitemap-directive-missing');
  const counts = new Map();
  for (const row of pages) if (row.title) counts.set(key(row.title),(counts.get(key(row.title)) ?? 0) + 1);
  const inbound = new Map();
  for (const row of pages) for (const dest of row.internal) inbound.set(dest,(inbound.get(dest) ?? 0)+1);
  for (const row of pages) {
    row.inbound = inbound.get(row.route) ?? 0;
    if (row.title && counts.get(key(row.title)) > 1) row.review.push('duplicate-page-title');
    if (row.route !== '/' && !row.inbound) row.review.push('no-inbound-link-from-sitemap-pages');
    row.pilot = pilot.includes(row.route);
    row.decision = blocks.some(s => s.startsWith(`${row.route}: `)) ? 'BLOCK' : row.review.length || row.defects.length ? 'REVIEW' : 'PASS';
  }
  return {blocks,pages};
}
function selfTest() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'joylab-seo-index-'));
  try {
    const route = '/articles/demo', file = pageFile(root,route);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(path.join(root,'sitemap.xml'),`<urlset><url><loc>${ORIGIN+route}</loc></url></urlset>`);
    fs.writeFileSync(path.join(root,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
    const good = `<html><head><title>Demo &amp; SEO | JoyLab</title><meta content="Demo > details" name="description"><meta name="robots" content="index,follow"><link href="${ORIGIN+route}" rel="canonical"><script type="application/ld+json">{"@graph":[{"@type":"Article"}]}</script></head><body><main><h1>Demo</h1><h2>핵심 요약</h2><p>Body.</p><h2>Sources</h2><a href="https://example.org/report">Source</a></main></body></html>`;
    fs.writeFileSync(file,good);
    const ok = audit(root,[route]);
    assert.equal(ok.blocks.length,0); assert.equal(ok.pages[0].title,'Demo & SEO | JoyLab');
    assert.equal(ok.pages[0].description,'Demo > details'); assert.ok(ok.pages[0].schemaTypes.includes('Article'));
    assert.ok(ok.pages[0].external.includes('example.org'));
    fs.writeFileSync(file,good.replace('</head>','<meta name="googlebot" content="noindex"></head>').replace('<h1>Demo</h1>','').replace('| JoyLab</title>','| JoyLab | JoyLab</title>'));
    const bad = audit(root,[route]); assert.ok(bad.blocks.some(x=>x.includes('robots-noindex'))); assert.ok(bad.blocks.some(x=>x.includes('missing-h1'))); assert.ok(bad.blocks.some(x=>x.includes('duplicate-brand-suffix')));
    assert.ok(audit(root,['/missing']).blocks.some(x=>x.includes('pilot-missing-from-sitemap')));
    fs.writeFileSync(file,good.replace(`href="${ORIGIN+route}"`,`href="${ORIGIN}/wrong"`)); assert.ok(audit(root,[route]).blocks.some(x=>x.includes('canonical-mismatch')));
    fs.writeFileSync(path.join(root,'sitemap.xml'),`<urlset><url><loc>${ORIGIN+route}</loc></url><url><loc>${ORIGIN+route}</loc></url></urlset>`); assert.ok(audit(root,[route]).blocks.some(x=>x.includes('duplicate-sitemap-loc')));
    console.log('SEO Index Quality Gate V1 self-test PASS');
  } finally {
    const fixture = pageFile(root,'/articles/demo');
    for (const file of [fixture,path.join(root,'sitemap.xml'),path.join(root,'robots.txt')]) if (fs.existsSync(file)) fs.unlinkSync(file);
    for (const dir of [path.dirname(fixture),path.join(root,'articles'),root]) if (fs.existsSync(dir)) fs.rmdirSync(dir);
  }
}
if (process.argv.includes('--self-test')) selfTest();
else {
  const result = audit(path.resolve('dist'));
  const summary = { sitemapPages:result.pages.length, pilotPages:result.pages.filter(p=>p.pilot).length, blocks:result.blocks.length, review:result.pages.filter(p=>p.decision==='REVIEW').length, pass:result.pages.filter(p=>p.decision==='PASS').length };
  const out = path.resolve('qa-artifacts','seo-index-quality-v1'); fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({version:1,generatedAt:new Date().toISOString(),summary,...result},null,2)+'\n');
  console.log('SEO Index Quality Gate V1',JSON.stringify(summary));
  for (const p of result.pages.filter(p=>p.pilot)) console.log(`${p.decision} ${p.route} inbound=${p.inbound} ${[...p.defects,...p.review].join(', ')}`);
  if (result.blocks.length) { for (const b of result.blocks) console.error('BLOCK '+b); process.exitCode=1; }
  else console.log('PASS: static release contract only; Google indexing is not guaranteed.');
}
