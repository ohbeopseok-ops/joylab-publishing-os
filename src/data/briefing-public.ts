import archive from './briefing-live.json';
import type { Briefing } from './briefing';
export type VerifiedBriefing=Briefing & {evidence:{model:string;marketSession:string;closeUtc:string;verifiedAt:string;verifiedDateKst:string;providers:string[];sourceFetchedAt:string[];treasuryDate:string;treasury10y:number;treasuryChangeBp:number;marketPriceBasis:string;crossCheck:string;score:number}};
export const verifiedBriefings:VerifiedBriefing[] = (archive.entries as unknown as VerifiedBriefing[]).filter(entry=>
  entry.evidence?.model==='JL-BRIEFING-OBSERVATION-V1'&&entry.id===entry.evidence.marketSession&&entry.id===entry.evidence.treasuryDate&&entry.evidence.providers.length===2&&entry.etfs.length===4
);
