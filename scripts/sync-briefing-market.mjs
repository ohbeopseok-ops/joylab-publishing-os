import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { verifyMarketInputs,verifyTreasury } from './briefing/validate-market-input.mjs';
import { fetchLicensedFeed,fetchTreasury } from './briefing/fetch-input.mjs';
import { calculateEntry } from './briefing/build-entry.mjs';

const out=fileURLToPath(new URL('../src/data/briefing-live.json',import.meta.url));
async function main(){
  if(process.env.BRIEFING_PUBLICATION_APPROVED!=='true'){
    console.log('HOLD_NOT_LICENSED: no market data requests and no output mutation');
    process.exitCode=2;return;
  }
  for(const k of ['BRIEFING_PRIMARY_URL','BRIEFING_VERIFY_URL'])assert.ok(process.env[k],`missing ${k}`);
  assert.notEqual(new URL(process.env.BRIEFING_PRIMARY_URL).hostname,new URL(process.env.BRIEFING_VERIFY_URL).hostname,'independent hosts required');
  const [primary,verify]=await Promise.all([fetchLicensedFeed(process.env.BRIEFING_PRIMARY_URL,process.env.BRIEFING_PRIMARY_TOKEN),fetchLicensedFeed(process.env.BRIEFING_VERIFY_URL,process.env.BRIEFING_VERIFY_TOKEN)]);
  const now=new Date();
  const market=verifyMarketInputs(primary,verify,now);
  const existing=JSON.parse(fs.readFileSync(out,'utf8'));
  assert.equal(existing.schemaVersion,1);
  assert.ok(Array.isArray(existing.entries));
  const latest=existing.entries[0]?.id;
  if(latest===market.session.date){console.log('NO_NEW_SESSION',latest);return;}
  assert.ok(!latest||latest<market.session.date,'refuse rollback to an older session');
  const years=[...new Set([market.session.date.slice(0,4),market.priorSession.date.slice(0,4)])];
  const yields=(await Promise.all(years.map(fetchTreasury))).flat();
  const treasury=verifyTreasury(yields,market.session,market.priorSession);
  const entry=calculateEntry(market,treasury,now);
  const next={schemaVersion:1,entries:[entry,...existing.entries].slice(0,60)};
  if(process.argv.includes('--dry-run')){console.log('VERIFIED_DRY_RUN',entry.id);return;}
  fs.writeFileSync(out+'.tmp',JSON.stringify(next,null,2)+'\n',{mode:0o644});
  fs.renameSync(out+'.tmp',out);
  console.log('VERIFIED_NEW_SESSION',entry.id);
}
main().catch(err=>{
  // Do not print provider payloads, tokens or endpoint URLs into public job logs.
  const msg=String(err.message).replace(/https?:\/\/\S+/g,'[redacted-url]');
  console.error('HOLD_VALIDATION_FAILED',msg.slice(0,300));process.exitCode=1;
});
