const gates = [
  "calendar_verified",
  "source_coverage_complete",
  "prediction_lock_verified",
  "registry_events_complete",
  "v3_reaudit_complete",
  "market_claims_verified",
  "conflicts_resolved",
  "slot_deviations_disclosed",
  "public_sources_verified",
  "privacy_scan_pass",
  "astro_contract_pass",
  "assets_verified",
  "identity_date_pass",
  "independent_review",
  "audit_available",
  "unique_key_reserved"
];
export { gates };
export function weekKey(week) {
  if(typeof week!=="string"||!/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/.test(week)) return null;
  const year=Number(week.slice(0,4)), n=Number(week.slice(6)); if(year<2000||year>9998)return null;
  const jan4=new Date(Date.UTC(year,0,4)), next=new Date(Date.UTC(year+1,0,4));
  const monday=d=>d.getTime()-((d.getUTCDay()+6)%7)*86400000;
  if(n>(monday(next)-monday(jan4))/604800000)return null;
  return "investment-prediction-review-"+week.toLowerCase();
}

export function classifySla(time) {
  if(time===null||time===undefined)return "MISSING";
  if(typeof time!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return "INVALID";
  if(time<"09:20")return "INVALID";
  if(time<="09:45")return "ON_TIME";
  if(time<="10:00")return "LATE";
  return "STALE";
}

export function preflight(input) {
  const missing=[];
  if(!input||typeof input!=="object"||Array.isArray(input))return {status:"HOLD",missing:["input"],authorizesWrite:false};
  if(!weekKey(input.week_id))missing.push("week_id");
  if(input.policy_version!=="1.0.0")missing.push("policy_version");
  if(!input.evidence||typeof input.evidence!=="object"||Array.isArray(input.evidence))missing.push("evidence");
  for(const k of gates)if(!Object.hasOwn(input.evidence??{},k)||input.evidence[k]!==true)missing.push(k);
  if(input.verdict_version!=="3.0")missing.push("verdict_version");
  const days=input.trading_days;
  if(!Number.isInteger(days)||days<1||days>5)missing.push("trading_days");
  else for(const k of ["registry_count","event_count"])if(input[k]!==days*3)missing.push(k);
  return {status:missing.length?"HOLD":"REVIEW_READY",missing,authorizesWrite:false};
}
