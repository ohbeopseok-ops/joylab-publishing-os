import assert from 'node:assert/strict';
import { SYMBOLS,PRICE_BASIS,verifyMarketInputs,verifyTreasury } from './briefing/validate-market-input.mjs';
import { calculateEntry } from './briefing/build-entry.mjs';
import { parseTreasuryXml } from './briefing/fetch-input.mjs';

const now=new Date('2026-12-19T22:30:00Z');
// Test-only synthetic fixture, never loaded in public site data.
const end=new Date('2026-12-18T12:00:00Z'),sessions=[];
for(let i=280;i>=0;i--){
 const d=new Date(end.getTime()-i*86400000);
 if([0,6].includes(d.getUTCDay()))continue;
 const date=d.toISOString().slice(0,10);
 // Simulate DST (2026 US DST March 8–November 1) for calendar handling tests.
 const utcHour=date>='2026-03-08'&&date<'2026-11-01'?'20':'21';
 sessions.push({date,closeUtc:`${date}T${utcHour}:00:00Z`});
}
const create=(provider,upstream)=>({schemaVersion:1,provider,upstream,priceBasis:PRICE_BASIS,fetchedAt:now.toISOString(),calendarThrough:'2026-12-19',sessions,bars:Object.fromEntries(SYMBOLS.map((s,i)=>[s,sessions.map((d,j)=>({date:d.date,close:100+i*20+j*0.12}))]))});
const a=create('test-a','test-upstream-a'),b=create('test-b','test-upstream-b');
const market=verifyMarketInputs(a,b,now);
assert.equal(market.session.date,'2026-12-18');
assert.equal(market.prices.SPY.length,200);
const treasury=verifyTreasury([{date:'2026-12-18',rate:4.20},{date:'2026-12-17',rate:4.18}],market.session,market.priorSession);
const entry=calculateEntry(market,treasury,now);assert.equal(entry.id,'2026-12-18');assert.equal(entry.weekday,'금');assert.equal(entry.etfs.length,4);assert.equal(entry.evidence.verifiedDateKst,'2026-12-20');
assert.equal(entry.regime,'안정');assert.equal(entry.evidence.score,0);
let bad=structuredClone(b);bad.bars.SPY.at(-1).close+=10;assert.throws(()=>verifyMarketInputs(a,bad,now),/price cross-check failed/);
bad=structuredClone(b);bad.bars.QQQ.pop();assert.throws(()=>verifyMarketInputs(a,bad,now),/invalid\/missing/);
bad=structuredClone(b);bad.sessions.pop();assert.throws(()=>verifyMarketInputs(a,bad,now),/calendars disagree|calendar coverage/);
bad=structuredClone(b);bad.upstream=a.upstream;assert.throws(()=>verifyMarketInputs(a,bad,now),/independent upstream/);
bad=structuredClone(b);bad.fetchedAt='2026-12-18T01:00:00Z';assert.throws(()=>verifyMarketInputs(a,bad,now),/stale or future/);
bad=structuredClone(b);bad.bars.TLT.push(bad.bars.TLT.at(-1));assert.throws(()=>verifyMarketInputs(a,bad,now),/duplicate/);
bad=structuredClone(b);bad.priceBasis='intraday';assert.throws(()=>verifyMarketInputs(a,bad,now),/regular-session/);
assert.throws(()=>verifyTreasury([{date:'2026-12-17',rate:4.18}],market.session,market.priorSession),/same-session/);
assert.deepEqual(parseTreasuryXml('<feed><entry><d:NEW_DATE m:type="Edm.DateTime">2026-12-18T00:00:00</d:NEW_DATE><d:BC_10YEAR m:type="Edm.Double">4.2</d:BC_10YEAR></entry></feed>'),[{date:'2026-12-18',rate:4.2}]);
assert.throws(()=>parseTreasuryXml('<feed/>'),/no observations/);
console.log('PASS briefing: weekends, ET/KST, 200-day data, price discrepancies, missing/stale data, independent upstream, duplicate, price basis, same-day Treasury, XML and calculated entry');

const { parseTreasurySeries, selectTreasuryWindow } = await import('./lib/market-data/treasury.mjs');
const curve = '<feed><entry><d:NEW_DATE>2026-12-18T00:00:00</d:NEW_DATE><d:BC_10YEAR>4.2</d:BC_10YEAR><d:BC_30YEAR>4.5</d:BC_30YEAR></entry><entry><d:NEW_DATE>2026-12-17T00:00:00</d:NEW_DATE><d:BC_10YEAR>4.1</d:BC_10YEAR><d:BC_30YEAR>4.4</d:BC_30YEAR></entry></feed>';
const ten = parseTreasurySeries(curve,'us10y'), thirty = parseTreasurySeries(curve,'us30y');
assert.equal(ten[0].date,'2026-12-17');
assert.equal(thirty.at(-1).rate,4.5);
assert.equal(selectTreasuryWindow(ten,thirty,now,2).us10y.length,2);
assert.throws(()=>selectTreasuryWindow(ten,thirty,new Date('2026-12-28T22:30:00Z'),2),/stale/);
assert.throws(()=>selectTreasuryWindow(ten,[{date:'2026-12-16',rate:4.5},thirty[1]],now,2),/differ/);
assert.throws(()=>parseTreasurySeries(curve.replace('4.2','99'),'us10y'),/plausible/);
assert.throws(()=>parseTreasurySeries(curve.replace('2026-12-17','2026-12-18'),'us10y'),/duplicate/);
console.log('PASS shared Treasury: 10Y/30Y, ordering, common dates, stale and invalid data');
