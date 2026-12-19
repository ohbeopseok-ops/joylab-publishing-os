import assert from 'node:assert/strict';
export { treasuryUrl, parseTreasurySeries as parseTreasuryXml, fetchTreasurySeries as fetchTreasury } from '../lib/market-data/treasury.mjs';
export async function fetchLicensedFeed(url,token){
  const parsed=new URL(url);assert.equal(parsed.protocol,'https:','feed must use HTTPS');
  assert.ok(!parsed.username&&!parsed.password&&!parsed.search&&!parsed.hash,'endpoint must not contain credentials or query; use bearer token');
  const response=await fetch(parsed,{redirect:'error',signal:AbortSignal.timeout(25000),headers:{accept:'application/json',...(token?{authorization:`Bearer ${token}`}:{})}});
  if(!response.ok)throw new Error(`licensed feed HTTP ${response.status}`);
  return response.json();
}
