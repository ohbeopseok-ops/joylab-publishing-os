import fs from 'node:fs';
import path from 'node:path';

// Public radar data contract (/briefing/radar).
// Guards three regressions:
//  1) KRX daily-bar consistency: price == spark_c[last], ma60 == spark_m[last],
//     change/change_pct recomputed from spark_c[last-1] → spark_c[last] (no session mismatch).
//  2) 단타·숏텀 v1/v2 fields: day_low/day_high/day_pos_pct/vol_today/vol_avg5/vol_ratio +
//     rsi14/vol_avg20/rvol20/hlc3_proxy/ma60_rising/foreign_d5 must exist, be internally
//     consistent, and never carry account/private fields. Also validates the top-level
//     market regime (KODEX 200 069500 종가 vs MA60).
//  3) Short-term backtest summary (public/data/scanner-shortterm-sim.json): the honest
//     IS/OOS/ALL + regime-filter numbers published alongside the tab.

const file = path.join(process.cwd(), 'public', 'data', 'scanner-public.json');
const simFile = path.join(process.cwd(), 'public', 'data', 'scanner-shortterm-sim.json');
const failures = [];

const ALLOWED_TOP_KEYS = new Set(['as_of', 'as_of_label', 'total', 'counts', 'breadth', 'regime', 'items']);
const ALLOWED_REGIME_KEYS = new Set(['bench', 'name', 'price', 'ma60', 'gap_pct', 'above', 'label', 'note']);
const ALLOWED_ITEM_KEYS = new Set([
  'code', 'name', 'price', 'change', 'change_pct', 'ma60', 'gap_pct',
  'ret_1m', 'ret_3m', 'rs_1m', 'rs_3m', 'atr14', 'atr_pct', 'atr_ref',
  'day_low', 'day_high', 'day_pos_pct', 'vol_today', 'vol_avg5', 'vol_ratio',
  // v2 지표 (2026-12-18 완료 일봉 기준)
  'rsi14', 'vol_avg20', 'rvol20', 'hlc3_proxy', 'ma60_rising', 'foreign_d5',
  'status', 'cat', 'tags', 'tag_kinds', 'spark_c', 'spark_m'
]);
const REQUIRED_ITEM_KEYS = [...ALLOWED_ITEM_KEYS];
const ALLOWED_SIM_KEYS = new Set([
  'available', 'as_of', 'period', 'split', 'costs', 'limits',
  'scenarios', 'filters', 'grade_breakdown', 'findings', 'sample_warnings'
]);
const REQUIRED_SIM_SCENARIOS = ['S0_v1_mixed', 'S_Day', 'S_Day_R2', 'S_Swing', 'S_Swing_R2'];
const DAY_BADGES = new Set(['day_buy', 'day_wait', 'day_watch', 'day_chase', 'day_rev', 'nobudget']);
const SWING_BADGES = new Set(['sw_pull', 'sw_trend', 'sw_watch', 'sw_hot', 'sw_rev', 'nobudget']);

function round1(x) { return Math.round(x * 10) / 10; }
function round2(x) { return Math.round(x * 100) / 100; }
function near(a, b, tol) { return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= tol; }
function isNum(x) { return typeof x === 'number' && Number.isFinite(x); }

// 단타·숏텀 v2 분류 (미니앱 classifyDay / classifySwing 과 동일 규칙)
function classifyDay(it, budget) {
  if (!it || !it.price) return 'day_watch';
  if (budget < Number(it.price)) return 'nobudget';
  const gap = it.gap_pct, pos = it.day_pos_pct, rv = it.rvol20, chg = it.change_pct, hlc3 = it.hlc3_proxy;
  if (rv != null && rv >= 1.5 && pos != null && pos <= 40 && (hlc3 == null || it.price <= hlc3)) return 'day_buy';
  if ((pos != null && pos >= 80) || (chg != null && chg >= 7)) return 'day_chase';
  if (gap != null && gap < 0) return 'day_rev';
  if (pos != null && pos <= 40) return 'day_wait';
  return 'day_watch';
}
function classifySwing(it, budget) {
  if (!it || !it.price) return 'sw_watch';
  if (budget < Number(it.price)) return 'nobudget';
  const gap = it.gap_pct, rsi = it.rsi14;
  if (gap == null) return 'sw_watch';
  if (gap < 0) return 'sw_rev';
  if (gap > 7 || (rsi != null && rsi > 70)) return 'sw_hot';
  if (gap <= 3.5 && rsi != null && rsi >= 40 && rsi <= 65) return 'sw_pull';
  if (gap > 0) return 'sw_trend';
  return 'sw_watch';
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

for (const key of Object.keys(data)) {
  if (!ALLOWED_TOP_KEYS.has(key)) failures.push(`unexpected/private top-level field ${key}`);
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

const dayCounts = { day_buy: 0, day_wait: 0, day_watch: 0, day_chase: 0, day_rev: 0, nobudget: 0 };
const swingCounts = { sw_pull: 0, sw_trend: 0, sw_watch: 0, sw_hot: 0, sw_rev: 0, nobudget: 0 };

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

  // 단타·숏텀 v1 fields
  const { day_low: lo, day_high: hi, day_pos_pct: pos, vol_today: vt, vol_avg5: va, vol_ratio: vr } = it;
  if (!(isNum(lo) && lo > 0)) failures.push(`${tag}: day_low invalid (${lo})`);
  if (!(isNum(hi) && hi > 0)) failures.push(`${tag}: day_high invalid (${hi})`);
  if (isNum(lo) && isNum(hi)) {
    if (lo > hi) failures.push(`${tag}: day_low ${lo} > day_high ${hi}`);
    if (isNum(it.price) && (it.price < lo || it.price > hi)) {
      failures.push(`${tag}: price ${it.price} outside day range ${lo}~${hi}`);
    }
    if (!isNum(pos) || pos < 0 || pos > 100) {
      failures.push(`${tag}: day_pos_pct invalid (${pos})`);
    } else {
      const expected = hi > lo ? round1(Math.max(0, Math.min(100, ((it.price - lo) / (hi - lo)) * 100))) : 50.0;
      if (!near(pos, expected, 0.051)) failures.push(`${tag}: day_pos_pct ${pos} != computed ${expected}`);
    }
  }
  if (!(isNum(vt) && vt >= 0)) failures.push(`${tag}: vol_today invalid (${vt})`);
  if (!(isNum(va) && va > 0)) failures.push(`${tag}: vol_avg5 invalid (${va})`);
  if (isNum(vt) && isNum(va) && va > 0) {
    const expected = round2(vt / va);
    if (!near(vr, expected, 0.0051)) failures.push(`${tag}: vol_ratio ${vr} != computed ${expected}`);
  }

  // 단타·숏텀 v2 indicators
  if (!(isNum(it.rsi14) && it.rsi14 >= 0 && it.rsi14 <= 100)) failures.push(`${tag}: rsi14 invalid (${it.rsi14})`);
  if (!(isNum(it.vol_avg20) && it.vol_avg20 > 0 && Number.isInteger(it.vol_avg20))) failures.push(`${tag}: vol_avg20 invalid (${it.vol_avg20})`);
  if (!(isNum(it.rvol20) && it.rvol20 >= 0)) failures.push(`${tag}: rvol20 invalid (${it.rvol20})`);
  if (isNum(it.rvol20) && isNum(vt) && isNum(it.vol_avg20) && it.vol_avg20 > 0) {
    const expected = round2(vt / it.vol_avg20);
    if (!near(it.rvol20, expected, 0.0051)) failures.push(`${tag}: rvol20 ${it.rvol20} != computed ${expected}`);
  }
  if (!(isNum(it.hlc3_proxy) && it.hlc3_proxy > 0)) failures.push(`${tag}: hlc3_proxy invalid (${it.hlc3_proxy})`);
  if (isNum(it.hlc3_proxy) && isNum(lo) && isNum(hi) && isNum(it.price)) {
    const expected = round1((hi + lo + it.price) / 3);
    if (!near(it.hlc3_proxy, expected, 0.051)) failures.push(`${tag}: hlc3_proxy ${it.hlc3_proxy} != computed ${expected}`);
    if (it.hlc3_proxy < lo || it.hlc3_proxy > hi) failures.push(`${tag}: hlc3_proxy ${it.hlc3_proxy} outside day range ${lo}~${hi}`);
  }
  if (typeof it.ma60_rising !== 'boolean') failures.push(`${tag}: ma60_rising invalid (${it.ma60_rising})`);
  if (!(isNum(it.foreign_d5) && it.foreign_d5 >= -50 && it.foreign_d5 <= 50)) failures.push(`${tag}: foreign_d5 invalid (${it.foreign_d5})`);

  const dayBadge = classifyDay(it, 1200000);
  if (!DAY_BADGES.has(dayBadge)) failures.push(`${tag}: unknown day badge ${dayBadge}`);
  dayCounts[dayBadge] += 1;
  const swingBadge = classifySwing(it, 1200000);
  if (!SWING_BADGES.has(swingBadge)) failures.push(`${tag}: unknown swing badge ${swingBadge}`);
  swingCounts[swingBadge] += 1;
}

// ── 시장 국면 (KODEX 200 069500 종가 vs MA60) ──
const regime = data.regime;
if (!regime || typeof regime !== 'object') {
  failures.push('regime missing');
} else {
  for (const key of Object.keys(regime)) {
    if (!ALLOWED_REGIME_KEYS.has(key)) failures.push(`regime: unexpected/private field ${key}`);
  }
  const bench = items.find((x) => x.code === regime.bench);
  if (!bench) {
    failures.push(`regime.bench ${regime.bench} not in items`);
  } else {
    if (regime.price !== bench.price) failures.push(`regime.price ${regime.price} != bench price ${bench.price}`);
    if (regime.ma60 !== bench.ma60) failures.push(`regime.ma60 ${regime.ma60} != bench ma60 ${bench.ma60}`);
    if (!near(regime.gap_pct, bench.gap_pct, 1e-6)) failures.push(`regime.gap_pct ${regime.gap_pct} != bench gap_pct ${bench.gap_pct}`);
    const above = bench.price > bench.ma60;
    if (regime.above !== above) failures.push(`regime.above ${regime.above} != computed ${above}`);
    const expectedLabel = above ? '상승·중립 국면' : '약세 국면';
    if (regime.label !== expectedLabel) failures.push(`regime.label ${regime.label} != ${expectedLabel}`);
    if (!above && !String(regime.note || '').includes('신규 진입 보류')) failures.push(`regime.note missing 약세 guidance (${regime.note})`);
  }
}

// ── 시뮬레이션 검증 요약 (public/data/scanner-shortterm-sim.json) ──
if (!fs.existsSync(simFile)) {
  failures.push('missing ' + simFile);
} else {
  let sim;
  try {
    sim = JSON.parse(fs.readFileSync(simFile, 'utf8'));
  } catch (error) {
    failures.push('shortterm sim invalid JSON — ' + error.message);
    sim = null;
  }
  if (sim) {
    for (const key of Object.keys(sim)) {
      if (!ALLOWED_SIM_KEYS.has(key)) failures.push(`shortterm sim: unexpected/private field ${key}`);
    }
    if (sim.available !== true) failures.push('shortterm sim: available != true');
    const byKey = new Map((sim.scenarios || []).map((s) => [s.key, s]));
    for (const key of REQUIRED_SIM_SCENARIOS) {
      const sc = byKey.get(key);
      if (!sc) { failures.push(`shortterm sim: missing scenario ${key}`); continue; }
      for (const cellKey of ['IS', 'OOS', 'ALL', 'ALL_regime']) {
        const cell = sc.cells && sc.cells[cellKey];
        if (!cell) { failures.push(`shortterm sim: ${key} missing ${cellKey}`); continue; }
        if (!isNum(cell.n) || cell.n < 0) failures.push(`shortterm sim: ${key}.${cellKey}.n invalid`);
        if (!isNum(cell.wr) || cell.wr < 0 || cell.wr > 100) failures.push(`shortterm sim: ${key}.${cellKey}.wr invalid`);
        if (!isNum(cell.expR)) failures.push(`shortterm sim: ${key}.${cellKey}.expR invalid`);
        if (!isNum(cell.mdd)) failures.push(`shortterm sim: ${key}.${cellKey}.mdd invalid`);
        if (!isNum(cell.ret)) failures.push(`shortterm sim: ${key}.${cellKey}.ret invalid`);
      }
    }
    if (!Array.isArray(sim.limits) || sim.limits.length === 0) failures.push('shortterm sim: limits missing');
    if (!Array.isArray(sim.findings) || sim.findings.length === 0) failures.push('shortterm sim: findings missing');
    if (!(sim.findings || []).some((x) => String(x).includes('99% 승률'))) failures.push('shortterm sim: findings must state no 99% win-rate');
    const sw = sim.sample_warnings || {};
    if (sw.min_n_recommended !== 15) failures.push(`shortterm sim: sample_warnings.min_n_recommended (${sw.min_n_recommended}) != 15`);
    if (!Array.isArray(sw.low_sample) || sw.low_sample.length === 0) failures.push('shortterm sim: sample_warnings.low_sample missing');
    if (!(sim.filters || []).length) failures.push('shortterm sim: filters missing');
  }
}

if (failures.length) {
  console.error('Radar data check FAILED (' + failures.length + ')');
  for (const failure of failures) console.error('- ' + failure);
  process.exit(1);
}

console.log('Radar data check OK: items=' + items.length + ', as_of=' + data.as_of);
console.log('  KRX daily-bar consistency: price/change/change_pct/ma60/gap_pct matched for all items');
console.log('  Short-term v1 fields: day_low/day_high/day_pos_pct/vol_today/vol_avg5/vol_ratio valid for all items');
console.log('  Short-term v2 fields: rsi14/vol_avg20/rvol20/hlc3_proxy/ma60_rising/foreign_d5 valid for all items');
console.log(`  Regime: ${regime.name} ${regime.price} vs MA60 ${regime.ma60} (${regime.gap_pct}%) → ${regime.label} / ${regime.note}`);
console.log('  Day badge counts (1,200,000원 default): ' + Object.entries(dayCounts).map(([k, v]) => `${k}=${v}`).join(' '));
console.log('  Swing badge counts (1,200,000원 default): ' + Object.entries(swingCounts).map(([k, v]) => `${k}=${v}`).join(' '));
console.log('  Short-term sim summary: scenarios=' + REQUIRED_SIM_SCENARIOS.length + ', filters=' + ((fs.existsSync(simFile) && JSON.parse(fs.readFileSync(simFile, 'utf8')).filters) || []).length);
