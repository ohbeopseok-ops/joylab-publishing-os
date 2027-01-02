export const CHANNEL_ID = 'UCL-5q1LqsWJf1vtuQYGs1hA';
// /xml/feeds/ is a static WebSub stub with no entries; the live feed is /feeds/.
export const FEED_URL = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL_ID;
const idPattern = /^[A-Za-z0-9_-]{11}$/;
const decode = value => value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, code) => {
  const named = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"};
  if (code in named) return named[code];
  const n = code.startsWith('#x') ? parseInt(code.slice(2),16) : Number(code.slice(1));
  return Number.isInteger(n) && n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : match;
});
function field(xml, name) {
  const match = xml.match(new RegExp('<'+name+'(?:\\s[^>]*)?>([^<]*)</'+name+'>'));
  return match ? decode(match[1]).trim() : '';
}
// Only the official, fixed-channel Atom feed is accepted; no URLs or HTML from upstream are rendered.
export function parseYoutubeFeed(xml, now = Date.now()) {
  if (typeof xml !== 'string' || xml.length > 500000 || /<!DOCTYPE|<!ENTITY/i.test(xml) || !/<feed\b/.test(xml)) return [];
  const entries = [...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/g)];
  const seen = new Set();
  const videos = [];
  for (const [,entry] of entries) {
    const id = field(entry,'yt:videoId');
    // Shorts share this feed; the research surfaces list long-form uploads only.
    if (/<link\b[^>]*href="https:\/\/www\.youtube\.com\/shorts\//.test(entry)) continue;
    const channel = field(entry,'yt:channelId');
    const title = field(entry,'title');
    const date = Date.parse(field(entry,'published'));
    if (channel !== CHANNEL_ID || !idPattern.test(id) || seen.has(id) || !title || title.length > 300 || !Number.isFinite(date) || date > now) continue;
    seen.add(id);
    videos.push({id,title,published:new Date(date).toISOString()});
  }
  return videos.sort((a,b)=>b.published.localeCompare(a.published)).slice(0,15);
}
const unavailable = headers => new Response(JSON.stringify({source:'unavailable',videos:[]}),{headers});
export async function latestYoutube(request, cache, fetcher = fetch) {
  const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=900'};
  if (request.method !== 'GET') return new Response(null,{status:405,headers:{Allow:'GET'}});
  const key = new Request(new URL('/media-latest.json',request.url));
  // Internal negative-cache key, never served directly: it shortens upstream retry storms
  // without letting the CDN or browsers pin the outage body.
  const negativeKey = new Request(new URL('/media-latest.json?source=unavailable',request.url));
  const failureHeaders = {...headers,'Cache-Control':'no-store'};
  try {
    const cached = await cache.match(key);
    if (cached) return cached;
    if (await cache.match(negativeKey)) return unavailable(failureHeaders);
    const response = await fetcher(FEED_URL,{headers:{Accept:'application/atom+xml'},redirect:'error',signal:AbortSignal.timeout(10000)});
    const videos = response.ok ? parseYoutubeFeed(await response.text()) : [];
    if (!videos.length) throw new Error('No verified feed entries');
    const result = new Response(JSON.stringify({source:'youtube-atom',videos}),{headers});
    await cache.put(key,result.clone()).catch(()=>{});
    return result;
  } catch {
    // The outage body is answered with no-store so a Cloudflare cache rule cannot hold it for hours.
    // Clients retain the reviewed archive.
    await cache.put(negativeKey,new Response('',{headers:{'Cache-Control':'public, max-age=300'}})).catch(()=>{});
    return unavailable(failureHeaders);
  }
}
