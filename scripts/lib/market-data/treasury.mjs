import assert from 'node:assert/strict';

export const treasuryUrl = year => `https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value=${year}`;
export const TREASURY_SOURCE = 'U.S. Treasury · Daily Treasury Par Yield Curve Rates';
const fields = { us10y: 'BC_10YEAR', us30y: 'BC_30YEAR' };
const cache = new Map();

export function parseTreasurySeries(xml, tenor = 'us10y') {
  assert.ok(Object.hasOwn(fields, tenor), 'unsupported Treasury tenor');
  const points = [];
  for (const match of xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/g)) {
    const date = match[1].match(/<d:NEW_DATE[^>]*>(\d{4}-\d{2}-\d{2})T[^<]*<\/d:NEW_DATE>/)?.[1];
    const field = fields[tenor];
    const raw = match[1].match(new RegExp(`<d:${field}[^>]*>(-?\\d+(?:\\.\\d+)?)<\\/d:${field}>`))?.[1];
    if (!date || raw === undefined) continue;
    const rate = Number(raw);
    assert.ok(Number.isFinite(rate) && rate >= -1 && rate <= 20, 'Treasury rate outside plausible range');
    points.push({ date, rate });
  }
  assert.ok(points.length, 'Treasury XML returned no observations');
  assert.equal(new Set(points.map(p => p.date)).size, points.length, 'Treasury duplicate dates');
  return points.sort((a,b) => a.date.localeCompare(b.date));
}

async function fetchYear(year) {
  assert.match(String(year), /^\d{4}$/);
  const r = await fetch(treasuryUrl(year), { redirect: 'error', signal: AbortSignal.timeout(20000), headers: { accept: 'application/xml', 'user-agent': 'JoyLab-Market-Data/1.0' } });
  if (!r.ok) throw new Error(`Treasury HTTP ${r.status}`);
  return r.text();
}

export async function fetchTreasurySeries(year, tenor = 'us10y') {
  if (!cache.has(year)) cache.set(year, fetchYear(year).catch(error => { cache.delete(year); throw error; }));
  return parseTreasurySeries(await cache.get(year), tenor);
}

export function selectTreasuryWindow(points10, points30, now, count = 30) {
  const nyDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
  const a = points10.filter(p => p.date <= nyDate).slice(-count);
  const b = points30.filter(p => p.date <= nyDate).slice(-count);
  assert.equal(a.length, count, 'incomplete Treasury 10Y history');
  assert.equal(b.length, count, 'incomplete Treasury 30Y history');
  assert.deepEqual(a.map(p => p.date), b.map(p => p.date), 'Treasury tenors differ in observation dates');
  const ageDays = (Date.parse(nyDate) - Date.parse(a.at(-1).date)) / 86400000;
  assert.ok(ageDays >= 0 && ageDays <= 4, 'Treasury latest observation stale');
  return { us10y: a, us30y: b };
}

export async function fetchTreasuryWindow(now = new Date(), count = 30) {
  const year = Number(new Intl.DateTimeFormat('en', { year:'numeric', timeZone:'America/New_York' }).format(now));
  const current = await Promise.all(['us10y','us30y'].map(t => fetchTreasurySeries(year,t)));
  const series = current.every(p => p.length >= count) ? current : await Promise.all(current.map(async (p,i) => [...await fetchTreasurySeries(year-1, i===0?'us10y':'us30y'), ...p]));
  return selectTreasuryWindow(...series, now, count);
}
