import fs from 'node:fs';
import path from 'node:path';

// Public radar data contract (/briefing/radar).
// Guards two regressions:
//  1) KRX daily-bar consistency: price == spark_c[last], ma60 == spark_m[last],
//     change/change_pct recomputed from spark_c[last-1] → spark_c[last] (no session mismatch).
//  2) 단타·숏텀 fields: day_low/day_high/day_pos_pct/vol_today/vol_avg5/vol_ratio must exist,
//     be internally consistent, and never carry account/private fields.

const file = path.join(process.cwd(), 'public', 'data', 'scanner-public.json');
const failures = [];

const ALLOWED_ITEM_KEYS = new Set([
  'code', 'name', 'price', 'change', 'change_pct', 'ma60', 'gap_pct',
  'ret_1m', 'ret_3m', 'rs_1m', 'rs_3m', 'atr14', 'atr_pct', 'atr_ref',
  'day_low', 'day_high', 'day_pos_pct', 'vol_today', 'vol_avg5', 'vol_ratio',
  'status', 'cat', 'tags', 'tag_kinds', 'spark_c', 'spark_m'
]);
const REQUIRED_ITEM_KEYS = [...ALLOWED_ITEM_KEYS];
const SHORT_BADGES = new Set(['pullback', 'swing', 'watch', 'chase', 'reverse', 'nobudget']);

function round1(x) { return Math.round(x * 10) / 10; }
function round2(x) { return Math.round(x * 100) / 100; }
function near(a, b, tol) { return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= tol; }

function baseBadge(it) {
  const gap = it.gap_pct;
  const pos = it.day_pos_pct;
  const vr = it.vol_ratio;
  if (gap >= 0 && vr != null && vr >= 1.2 && pos != null && pos <= 40) return 'pullback';
  if (gap >= 0 && gap <= 3.0) return 'swing';
  if ((pos != null && pos >= 85) || gap >= 6.0) return 'chase';
  if (gap < 0) return 'reverse';
  return 'watch';
}

if (!fs.existsSync(file)) {
  console.error('Radar data check FAILED: missing ' + file);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (error) {
  console.error('Radar data check FAILED: invalid JSON — ' + error.message);
  process.exit(1);
}

const items = Array.isArray(data.items) ? data.items : [];
if (data.total !== items.length) failures.push(`total (${data.total}) != items.length (${items.length})`);
if (items.length === 0) failures.push('items is empty');

const computed = {
  all: items.length,
  near: items.filter((x) => x.cat === 'near').length,
  ext: items.filter((x) => x.cat === 'ext').length,
  watch: items.filter((x) => x.cat === 'below' || x.cat === 'deep').length,
  below: items.filter((x) => x.cat === 'below').length,
  deep: items.filter((x) => x.cat === 'deep').length
};
for (const [key, value] of Object.entries(computed)) {
  if (!data.counts || data.counts[key] !== value) {
    failures.push(`counts.${key} (${data.counts && data.counts[key]}) != computed (${value})`);
  }
}

const badgeCounts = { pullback: 0, swing: 0, watch: 0, chase: 0, reverse: 0, nobudget: 0 };

for (const it of items) {
  const tag = `${it.code || '?'} ${it.name || ''}`.trim();
  const keys = Object.keys(it);
  for (const key of REQUIRED_ITEM_KEYS) {
    if (!(key in it)) failures.push(`${tag}: missing field ${key}`);
  }
  for (const key of keys) {
    if (!ALLOWED_ITEM_KEYS.has(key)) failures.push(`${tag}: unexpected/private field ${key}`);
  }

  const c = Array.isArray(it.spark_c) ? it.spark_c : [];
  const m = Array.isArray(it.spark_m) ? it.spark_m : [];
  if (c.length !== 60 || m.length !== 60) failures.push(`${tag}: spark series length c=${c.length} m=${m.length} (expected 60)`);
  if (c.length >= 2) {
    const last = c[c.length - 1];
    const prev = c[c.length - 2];
    if (it.price !== last) failures.push(`${tag}: price ${it.price} != spark_c last ${last}`);
    const chg = last - prev;
    if (!near(it.change, chg, 1e-6)) failures.push(`${tag}: change ${it.change} != spark_c[last]-spark_c[last-1] (${chg})`);
    const pct = prev ? round2((chg / prev) * 100) : NaN;
    if (!near(it.change_pct, pct, 0.011)) failures.push(`${tag}: change_pct ${it.change_pct} != daily-bar ${pct}`);
  }
  if (m.length && it.ma60 !== m[m.length - 1]) failures.push(`${tag}: ma60 ${it.ma60} != spark_m last ${m[m.length - 1]}`);
  if (it.ma60) {
    const gap = round2(((it.price - it.ma60) / it.ma60) * 100);
    if (!near(it.gap_pct, gap, 0.006)) failures.push(`${tag}: gap_pct ${it.gap_pct} != computed ${gap}`);
  }

  // 단타·숏텀 fields
  const { day_low: lo, day_high: hi, day_pos_pct: pos, vol_today: vt, vol_avg5: va, vol_ratio: vr } = it;
  if (!(typeof lo === 'number' && isFinite(lo) && lo > 0)) failures.push(`${tag}: day_low invalid (${lo})`);
  if (!(typeof hi === 'number' && isFinite(hi) && hi > 0)) failures.push(`${tag}: day_high invalid (${hi})`);
  if (typeof lo === 'number' && typeof hi === 'number') {
    if (lo > hi) failures.push(`${tag}: day_low ${lo} > day_high ${hi}`);
    if (typeof it.price === 'number' && (it.price < lo || it.price > hi)) {
      failures.push(`${tag}: price ${it.price} outside day range ${lo}~${hi}`);
    }
    if (typeof pos !== 'number' || !isFinite(pos) || pos < 0 || pos > 100) {
      failures.push(`${tag}: day_pos_pct invalid (${pos})`);
    } else {
      const expected = hi > lo ? round1(Math.max(0, Math.min(100, ((it.price - lo) / (hi - lo)) * 100))) : 50.0;
      if (!near(pos, expected, 0.051)) failures.push(`${tag}: day_pos_pct ${pos} != computed ${expected}`);
    }
  }
  if (!(typeof vt === 'number' && isFinite(vt) && vt >= 0)) failures.push(`${tag}: vol_today invalid (${vt})`);
  if (!(typeof va === 'number' && isFinite(va) && va > 0)) failures.push(`${tag}: vol_avg5 invalid (${va})`);
  if (typeof vt === 'number' && typeof va === 'number' && va > 0) {
    const expected = round2(vt / va);
    if (!near(vr, expected, 0.0051)) failures.push(`${tag}: vol_ratio ${vr} != computed ${expected}`);
  }

  const badge = baseBadge(it);
  if (!SHORT_BADGES.has(badge)) failures.push(`${tag}: unknown short badge ${badge}`);
  badgeCounts[badge] += 1;
}

if (failures.length) {
  console.error('Radar data check FAILED (' + failures.length + ')');
  for (const failure of failures) console.error('- ' + failure);
  process.exit(1);
}

console.log('Radar data check OK: items=' + items.length + ', as_of=' + data.as_of);
console.log('  KRX daily-bar consistency: price/change/change_pct/ma60/gap_pct matched for all items');
console.log('  Short-term fields: day_low/day_high/day_pos_pct/vol_today/vol_avg5/vol_ratio valid for all items');
console.log('  Base badge counts (1,200,000원 default): ' + Object.entries(badgeCounts).map(([k, v]) => `${k}=${v}`).join(' '));
