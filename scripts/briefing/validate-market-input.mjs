import assert from 'node:assert/strict';

export const SYMBOLS = ['SPY','QQQ','TLT','SCHD'];
export const PRICE_BASIS = 'USD_REGULAR_SESSION_OFFICIAL_CLOSE_SPLIT_ADJUSTED';
export const dateIn = (value, timeZone) => new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
const validNumber = value => typeof value==='number' && Number.isFinite(value);
const hashableId = value => typeof value==='string' && /^[A-Za-z0-9_.-]{1,64}$/.test(value);

function sessions(feed, now) {
  assert.ok(feed && hashableId(feed.provider), 'invalid provider identifier');
  assert.equal(feed.priceBasis,PRICE_BASIS,'regular-session split-adjusted official close required');
  assert.equal(feed.schemaVersion,1,'feed schema');
  const time=Date.parse(feed.fetchedAt);
  assert.ok(Number.isFinite(time)&&time<=now.getTime()+60000&&time>=now.getTime()-30*60000,'feed fetch timestamp stale or future');
  assert.ok(Array.isArray(feed.sessions)&&feed.sessions.length>=200,'market calendar missing');
  const sorted=[...feed.sessions].sort((a,b)=>a.date.localeCompare(b.date));
  assert.equal(new Set(sorted.map(s=>s.date)).size,sorted.length,'duplicate calendar session');
  for(const s of sorted){
    assert.ok(validDate(s.date)&&typeof s.closeUtc==='string'&&s.closeUtc.endsWith('Z')&&Number.isFinite(Date.parse(s.closeUtc)),'bad session');
    assert.equal(dateIn(s.closeUtc,'America/New_York'),s.date,'calendar ET date mismatch');
    const closeET=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(s.closeUtc));
    assert.ok(['16:00','13:00'].includes(closeET),'unexpected regular-session close time');
    assert.ok(![0,6].includes(new Date(s.date+'T12:00:00Z').getUTCDay()),'weekend session invalid');
  }
  const todayET=dateIn(now,'America/New_York');
  assert.ok(sorted.at(-1).date>=todayET || (Date.parse(todayET)-Date.parse(sorted.at(-1).date))<=4*86400000,'calendar coverage stale');
  assert.ok(validDate(feed.calendarThrough)&&feed.calendarThrough>=todayET,'calendar does not cover current ET date');
  const completed=sorted.filter(s=>Date.parse(s.closeUtc)+30*60000<=now.getTime());
  assert.ok(completed.length>=200,'insufficient completed trading sessions');
  return completed.slice(-200);
}

function validateBars(feed, expected) {
  const out={};
  for(const symbol of SYMBOLS) {
    const bars=feed.bars?.[symbol];
    assert.ok(Array.isArray(bars),`missing ${symbol} prices`);
    assert.equal(new Set(bars.map(b=>b.date)).size,bars.length,`duplicate ${symbol} session`);
    const map=new Map(bars.map(b=>[b.date,b.close]));
    const history=expected.map(s=>({date:s.date,close:map.get(s.date)}));
    for(const row of history)assert.ok(validNumber(row.close)&&row.close>0,`invalid/missing ${symbol} ${row.date}`);
    for(let i=1;i<history.length;i++)assert.ok(Math.abs(history[i].close/history[i-1].close-1)<0.35,`large move/corporate action review: ${symbol} ${history[i].date}`);
    out[symbol]=history;
  }
  return out;
}

export function verifyMarketInputs(primary,verify,now) {
  assert.notEqual(primary.provider,verify.provider,'independent provider required');
  assert.notEqual(primary.upstream,verify.upstream,'independent upstream required');
  assert.ok(hashableId(primary.upstream)&&hashableId(verify.upstream),'upstream IDs required');
  const a=sessions(primary,now),b=sessions(verify,now);
  assert.deepEqual(a,b,'independent market calendars disagree');
  const prices=validateBars(primary,a),other=validateBars(verify,b);
  for(const symbol of SYMBOLS) for(let i=0;i<a.length;i++){
    const price=prices[symbol][i].close,secondary=other[symbol][i].close;
    assert.ok(Math.abs(price-secondary)<=Math.max(0.02,price*0.001),`price cross-check failed: ${symbol} ${a[i].date}`);
  }
  return {session:a.at(-1),priorSession:a.at(-2),prices,providers:[primary.provider,verify.provider],fetchedAt:[primary.fetchedAt,verify.fetchedAt]};
}

export function verifyTreasury(points,session,priorSession) {
  const map=new Map(points.map(p=>[p.date,p.rate]));
  const current=map.get(session.date);
  const prior=map.get(priorSession.date);
  assert.ok(validNumber(current)&&current>=-1&&current<=20,'Treasury latest same-session 10Y rate missing');
  assert.ok(validNumber(prior)&&prior>=-1&&prior<=20,'Treasury prior same-session 10Y rate missing');
  return {current,prior,changeBp:(current-prior)*100};
}
