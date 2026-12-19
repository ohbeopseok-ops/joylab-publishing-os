import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fetchTreasuryWindow, TREASURY_SOURCE, treasuryUrl } from './lib/market-data/treasury.mjs';
const out = new URL('../src/data/briefing-treasury.json', import.meta.url);
const now = new Date();
const { us10y, us30y } = await fetchTreasuryWindow(now, 2);
const basis = us10y.at(-1).date;
const previous = JSON.parse(fs.readFileSync(out, 'utf8'));
assert.ok(!previous.asOf || previous.asOf <= basis, 'refuse older Treasury snapshot');
const next = {
  schemaVersion: 1,
  asOf: basis,
  previousAsOf: us10y[0].date,
  source: TREASURY_SOURCE,
  sourceUrl: treasuryUrl(basis.slice(0,4)),
  us10y: us10y[1].rate,
  us30y: us30y[1].rate,
  change10yBp: Math.round((us10y[1].rate - us10y[0].rate)*100),
  change30yBp: Math.round((us30y[1].rate - us30y[0].rate)*100)
};
const { fetchedAt, ...old } = previous;
if (JSON.stringify(old) === JSON.stringify(next)) { console.log('NO_NEW_TREASURY_OBSERVATION',basis); }
else if (process.argv.includes('--dry-run')) { console.log('VERIFIED_TREASURY_DRY_RUN',basis); }
else {
  fs.writeFileSync(new URL(out.href+'.tmp'), JSON.stringify({...next,fetchedAt:now.toISOString()}, null, 2)+'\n');
  fs.renameSync(new URL(out.href+'.tmp'), out);
  console.log('VERIFIED_TREASURY_OBSERVATION',basis);
}
