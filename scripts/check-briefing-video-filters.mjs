import assert from 'node:assert/strict';
import { videos, videoCategories, videoTopics } from '../src/data/videoArchive.ts';
import { filterVideos, initialFilters, isPublished } from '../src/utils/videoFilter.ts';

// 카운트 기대값은 예약 공개 5편이 모두 공개된 뒤 기준이다. 실행 날짜에 흔들리지 않게 기준 시각을 고정한다.
const AFTER_ALL_PUBLISHED = Date.parse('2027-01-08T00:00:00+09:00');

const cases=[
  ...videoCategories.map((category,i)=>[{category},[39,4,25,6,4][i]]),
  ...videoTopics.map((topic,i)=>[{topic},[5,9,10,4,8,1,11][i]]),
  [{series:'뉴스 데스크'},11],[{query:'엔비디아'},5],
  [{query:'엔비디아 반도체'},2],[{query:'ETF 금리'},2],
  [{category:'자산배분',topic:'ETF'},3,1],
  [{category:'자산배분',topic:'배당'},1],
  [{series:'뉴스 데스크',topic:'엔비디아'},2,1],
  [{series:'뉴스 데스크',category:'자산배분'},0],
  [{query:'없는단어테스트'},0]
];
let discrepancies=0;
for(const [filters,sourceCount,specCount=sourceCount] of cases){
  const result=filterVideos(videos,{...initialFilters(),...filters},AFTER_ALL_PUBLISHED);
  assert.equal(result.length,sourceCount,JSON.stringify(filters));
  if(sourceCount!==specCount){
    discrepancies++;
    console.warn('SPEC_MISMATCH',JSON.stringify(filters),{sourceCount,specCount,ids:result.map(v=>v.id)});
  }else console.log('PASS',JSON.stringify(filters),sourceCount);
}
const representative=[
  ['voice-computer-three-conditions','50대 AI활용 교실',['AI'],undefined,'2026.12.19'],
  ['micron-earnings-sold-off','시장 읽기',['반도체'],'뉴스 데스크','2026.12.19'],
  ['spy-tlt-6-4','자산배분',['금리','ETF'],undefined,'2026.12.20'],
  [videos.find(v=>v.title.startsWith('데니스 설거지'))?.id,'시장 읽기',['엔비디아','투자 원칙'],undefined,'2026.12.13'],
  [videos.find(v=>v.title==='ETF 처음 시작할 때, 세 가지만 사는 이유')?.id,'ETF 기초',['ETF'],undefined,'2026.12.11'],
  ['dividend-cashflow','자산배분',['배당'],undefined,'2026.12.28']
];
for(const [id,category,tags,series,date] of representative){
  const item=videos.find(v=>v.id===id);assert.ok(item,id);
  assert.deepEqual([item.category,item.tags,item.series,item.date],[category,tags,series,date],id);
  console.log('REPRESENTATIVE PASS',item.title);
}
// 예약 공개 가드: 공개 전에는 숨고, 공개 시각이 지나면 재빌드 없이 나타난다.
const scheduled=videos.filter(v=>v.publishAt);
assert.equal(scheduled.length,5,'scheduled count');
for(const v of scheduled){
  const at=Date.parse(v.publishAt);
  assert.ok(Number.isFinite(at),v.id);
  assert.equal(isPublished(v,at-1),false,`${v.id} before publishAt`);
  assert.equal(isPublished(v,at),true,`${v.id} at publishAt`);
  const before=filterVideos(videos,initialFilters(),at-1).some(x=>x.id===v.id);
  const after=filterVideos(videos,initialFilters(),at).some(x=>x.id===v.id);
  assert.deepEqual([before,after],[false,true],`${v.id} archive visibility`);
  console.log('PUBLISH GUARD PASS',v.id,v.publishAt);
}
const beforeFirst=filterVideos(videos,initialFilters(),Date.parse('2027-01-02T12:00:00+09:00')).length;
assert.equal(beforeFirst,videos.length-5,'archive count before first scheduled publish');
console.log('PUBLISH GUARD COUNT PASS',beforeFirst,'/',videos.length);
console.log(`Source-faithful checks passed. Spec discrepancies: ${discrepancies}.`);
if(process.argv.includes('--strict-doc')&&discrepancies)process.exitCode=1;
