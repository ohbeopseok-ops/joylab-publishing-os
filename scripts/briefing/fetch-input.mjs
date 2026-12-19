import assert from 'node:assert/strict';
export const treasuryUrl=year=>`https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value=${year}`;
export function parseTreasuryXml(xml){
  const points=[];
  for(const match of xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/g)){
    const date=match[1].match(/<d:NEW_DATE[^>]*>(\d{4}-\d{2}-\d{2})T[^<]*<\/d:NEW_DATE>/)?.[1];
    const rate=match[1].match(/<d:BC_10YEAR[^>]*>(-?\d+(?:\.\d+)?)<\/d:BC_10YEAR>/)?.[1];
    if(date&&rate!==undefined)points.push({date,rate:Number(rate)});
  }
  assert.ok(points.length,'Treasury XML returned no observations');
  assert.equal(new Set(points.map(p=>p.date)).size,points.length,'Treasury duplicate dates');
  return points;
}
export async function fetchTreasury(year) {
  const url=treasuryUrl(year);
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000),headers:{accept:'application/xml','user-agent':'JoyLab-Briefing/1.0'}});
  if(!r.ok)throw new Error(`Treasury HTTP ${r.status}`);
  return parseTreasuryXml(await r.text());
}
export async function fetchLicensedFeed(url,token){
  const parsed=new URL(url);assert.equal(parsed.protocol,'https:','feed must use HTTPS');
  assert.ok(!parsed.username&&!parsed.password&&!parsed.search&&!parsed.hash,'endpoint must not contain credentials or query; use bearer token');
  const response=await fetch(parsed,{redirect:'error',signal:AbortSignal.timeout(25000),headers:{accept:'application/json',...(token?{authorization:`Bearer ${token}`}:{})}});
  if(!response.ok)throw new Error(`licensed feed HTTP ${response.status}`);
  return response.json();
}
