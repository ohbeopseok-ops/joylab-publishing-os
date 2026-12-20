import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { CHANNEL_ID, FEED_URL, parseYoutubeFeed } from '../worker/youtube-feed.js';
import { legacyVideos, videoCategories, videoTopics, videoSeries } from '../src/data/videoArchive.ts';
const PATH='src/data/videoArchive.auto.json';
const START='[JOYLAB_ARCHIVE_V1]', END='[/JOYLAB_ARCHIVE_V1]';
export const videoId=v=>v.youtubeUrl?.match(/^https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})$/)?.[1];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'');
const plain=(s,max)=>typeof s==='string'&&s.trim()===s&&s.length>0&&s.length<=max&&!/[\u0000-\u001f<>]/.test(s);
const decode=s=>s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(m,c)=>{const n={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}; if(Object.hasOwn(n,c))return n[c];const x=c.startsWith('#x')?parseInt(c.slice(2),16):Number(c.slice(1));return x>0&&x<=0x10ffff&&!(x>=0xd800&&x<=0xdfff)?String.fromCodePoint(x):m;});
export function entries(xml,now=Date.now()){
  const checked=parseYoutubeFeed(xml,now);
  if(!checked.length)throw Error('HOLD: official Atom unavailable or empty');
  const desc=new Map();
  for(const [,block] of xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/g)){
    const id=block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const channel=block.match(/<yt:channelId>([^<]+)<\/yt:channelId>/)?.[1];
    const raw=block.match(/<media:description(?:\s[^>]*)?>([\s\S]*?)<\/media:description>/)?.[1];
    if(channel===CHANNEL_ID&&id&&raw!==undefined&&!desc.has(id))desc.set(id,decode(raw));
  }
  return checked.map(v=>({...v,description:desc.get(v.id)||''}));
}
export function extract(video){
  const d=video.description;
  if(d.split(START).length!==2||d.split(END).length!==2)throw Error('HOLD_NO_REVIEWED_ARCHIVE_BLOCK');
  const a=d.indexOf(START)+START.length,b=d.indexOf(END);
  if(b<a||b-a>4000)throw Error('HOLD_INVALID_BLOCK');
  const p=JSON.parse(d.slice(a,b).trim());
  if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!['qa','category','series','tags','summary','takeaways'].includes(k)))throw Error('HOLD_SCHEMA');
  if(p.qa!=='QA_PASS'||!videoCategories.slice(1).includes(p.category)||p.series!==undefined&&!videoSeries.includes(p.series)||!Array.isArray(p.tags)||p.tags.some(t=>!videoTopics.includes(t))||new Set(p.tags).size!==p.tags.length||!plain(p.summary,360)||!Array.isArray(p.takeaways)||p.takeaways.length!==3||!p.takeaways.every(t=>plain(t,180))||new Set(p.takeaways.map(norm)).size!==3||!plain(video.title,300))throw Error('HOLD_SCHEMA_OR_QA');
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(video.published)).replaceAll('-','.');
  const v={id:'youtube-'+video.id,title:video.title,category:p.category,date,views:'신규',thumbnail:'https://img.youtube.com/vi/'+video.id+'/hqdefault.jpg',summary:p.summary,takeaways:p.takeaways,youtubeSearch:video.title,youtubeUrl:'https://www.youtube.com/watch?v='+video.id,tags:p.tags,...(p.series?{series:p.series}:{})};
  return v;
}
export function validate(records,base=legacyVideos){
  if(!Array.isArray(records))throw Error('invalid archive');
  const ids=new Set(base.map(x=>x.id)),urls=new Set(base.map(videoId).filter(Boolean)),titles=new Set(base.map(x=>norm(x.title)));
  for(const v of records){
    const id=videoId(v);
    if(!id||v.id!=='youtube-'+id||ids.has(v.id)||urls.has(id)||titles.has(norm(v.title))||!plain(v.title,300)||!videoCategories.slice(1).includes(v.category)||v.series!==undefined&&!videoSeries.includes(v.series)||!Array.isArray(v.tags)||v.tags.some(t=>!videoTopics.includes(t))||new Set(v.tags).size!==v.tags.length||!plain(v.summary,360)||!Array.isArray(v.takeaways)||v.takeaways.length!==3||!v.takeaways.every(t=>plain(t,180))||new Set(v.takeaways.map(norm)).size!==3||!/^\d{4}\.\d{2}\.\d{2}$/.test(v.date)||v.views!=='신규'||v.thumbnail!=='https://img.youtube.com/vi/'+id+'/hqdefault.jpg'||v.youtubeSearch!==v.title||Object.keys(v).some(k=>!['id','title','category','date','views','thumbnail','summary','takeaways','youtubeSearch','youtubeUrl','tags','series'].includes(k)))throw Error('invalid or duplicate machine archive item: '+v.id);
    ids.add(v.id);urls.add(id);titles.add(norm(v.title));
  }
}
export function reconcile(feed,previous,base=legacyVideos){
  validate(previous,base);
  const result=[...previous],hold=[],added=[];
  const ids=new Set([...base,...previous].map(videoId).filter(Boolean)),titles=new Set([...base,...previous].map(v=>norm(v.title)));
  for(const video of feed){
    if(ids.has(video.id))continue;
    if(titles.has(norm(video.title))){hold.push({id:video.id,reason:'HOLD_POSSIBLE_LEGACY_DUPLICATE'});continue;}
    try{const item=extract(video);result.push(item);added.push(video.id);ids.add(video.id);titles.add(norm(item.title));}
    catch(e){hold.push({id:video.id,reason:String(e.message).startsWith('HOLD_')?e.message:'HOLD_INVALID_BLOCK'});}
  }
  result.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
  validate(result,base);return {result,added,hold};
}
async function main(){
  const current=JSON.parse(fs.readFileSync(PATH,'utf8'));
  if(process.argv.includes('--validate')){validate(current); console.log('Archive contract PASS');return;}
  const response=await fetch(FEED_URL,{headers:{Accept:'application/atom+xml'},redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('HOLD: Atom HTTP '+response.status);
  const feed=entries(await response.text());
  const {result,added,hold}=reconcile(feed,current);
  const data=JSON.stringify(result,null,2)+'\n';
  const report={source:FEED_URL,channel:CHANNEL_ID,checkedAt:new Date().toISOString(),added,hold,candidateSha256:createHash('sha256').update(data).digest('hex')};
  fs.writeFileSync('video-archive-run.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
  if(!process.argv.includes('--dry-run')&&added.length)fs.writeFileSync(PATH,data);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
