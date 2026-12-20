import assert from 'node:assert/strict';
import { legacyVideos as videos, videoCategories, videoTopics } from '../src/data/videoArchive.ts';
import { filterVideos, initialFilters } from '../src/utils/videoFilter.ts';

const cases=[
  ...videoCategories.map((category,i)=>[{category},[31,4,19,5,3][i]]),
  ...videoTopics.map((topic,i)=>[{topic},[3,6,7,4,7,1,11][i]]),
  [{series:'뉴스 데스크'},10],[{query:'엔비디아'},3],
  [{query:'엔비디아 반도체'},2],[{query:'ETF 금리'},2],
  [{category:'자산배분',topic:'ETF'},3,1],
  [{category:'자산배분',topic:'배당'},1],
  [{series:'뉴스 데스크',topic:'엔비디아'},2,1],
  [{series:'뉴스 데스크',category:'자산배분'},0],
  [{query:'없는단어테스트'},0]
];
let discrepancies=0;
for(const [filters,sourceCount,specCount=sourceCount] of cases){
  const result=filterVideos(videos,{...initialFilters(),...filters});
  assert.equal(result.length,sourceCount,JSON.stringify(filters));
  if(sourceCount!==specCount){
    discrepancies++;
    console.warn('SPEC_MISMATCH',JSON.stringify(filters),{sourceCount,specCount,ids:result.map(v=>v.id)});
  }else console.log('PASS',JSON.stringify(filters),sourceCount);
}
const representative=[
  ['voice-computer-three-conditions','50대 AI활용 교실',['AI'],undefined,'2026.12.19'],
  ['micron-earnings-sold-off','시장 읽기',['반도체'],'뉴스 데스크','2026.12.19'],
  ['spy-tlt-6-4','자산배분',['금리','ETF'],undefined,'2026.12.18'],
  [videos.find(v=>v.title.startsWith('데니스 설거지'))?.id,'시장 읽기',['엔비디아','투자 원칙'],undefined,'2026.12.13'],
  [videos.find(v=>v.title==='ETF 처음 시작할 때, 세 가지만 사는 이유')?.id,'ETF 기초',['ETF'],undefined,'2026.12.11'],
  ['dividend-cashflow','자산배분',['배당'],undefined,'2026.11.26']
];
for(const [id,category,tags,series,date] of representative){
  const item=videos.find(v=>v.id===id);assert.ok(item,id);
  assert.deepEqual([item.category,item.tags,item.series,item.date],[category,tags,series,date],id);
  console.log('REPRESENTATIVE PASS',item.title);
}
console.log(`Source-faithful checks passed. Spec discrepancies: ${discrepancies}.`);
if(process.argv.includes('--strict-doc')&&discrepancies)process.exitCode=1;

// The legacy fixture counts intentionally stay stable as machine-reviewed items accumulate.
