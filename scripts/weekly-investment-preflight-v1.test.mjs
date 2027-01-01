import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gates, weekKey, classifySla, preflight } from './weekly-investment-preflight-v1.mjs';
function testCases(assert) {
  const ok={week_id:"2026-W49",policy_version:"1.0.0",verdict_version:"3.0",trading_days:5,registry_count:15,event_count:15,evidence:Object.fromEntries(gates.map(k=>[k,true]))};
  assert(preflight(ok).status==="REVIEW_READY","valid candidate");
  assert(preflight(ok).authorizesWrite===false,"never authorizes write");
  for(const k of gates){for(const v of [false,null,"true",1,undefined])assert(preflight({...ok,evidence:{...ok.evidence,[k]:v}}).status==="HOLD",k+" invalid");}
  assert(preflight(null).status==="HOLD","null");
  assert(preflight({...ok,evidence:[]}).status==="HOLD","array");
  assert(preflight({...ok,verdict_version:"2.0"}).status==="HOLD","old verdict");
  assert(preflight({...ok,registry_count:0,event_count:0}).status==="HOLD","missing ledger");
  assert(preflight({...ok,trading_days:4,registry_count:12,event_count:12}).status==="REVIEW_READY","holiday week");
  assert(preflight({...ok,trading_days:0,registry_count:0,event_count:0}).status==="HOLD","no trading day");
  assert(preflight({...ok,trading_days:"5"}).status==="HOLD","string count");
  assert(preflight({...ok,policy_version:"2.0"}).status==="HOLD","wrong policy");
  assert(weekKey("2026-W53")!==null,"valid week 53");
  assert(weekKey("2025-W53")===null,"invalid week 53");
  assert(weekKey("2026-W49")==="investment-prediction-review-2026-w49","slug");
  assert(weekKey("../2026-W49")===null,"traversal");
  for(const [t,v] of [[null,"MISSING"],["09:19","INVALID"],["09:20","ON_TIME"],["09:45","ON_TIME"],["09:46","LATE"],["10:00","LATE"],["10:01","STALE"],["10:20","STALE"],["09:99","INVALID"],["9:30","INVALID"]])assert(classifySla(t)===v,"SLA "+t);
}
test('weekly investment preflight contract', () => testCases((condition,label)=>assert.ok(condition,label)));
