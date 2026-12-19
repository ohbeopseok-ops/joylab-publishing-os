import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const config = JSON.parse(readFileSync(new URL('../../src/config/media-channel.json',import.meta.url),'utf8'));
const SITE=config.site;
const videoPattern=/^[A-Za-z0-9_-]{11}$/;
const articlePattern=/^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/;
const hash=s=>createHash('sha256').update(s).digest('hex');
const clean=(s,max)=>typeof s==='string'?s.replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,max):'';
const share=(path,campaign)=>SITE+path+'?'+new URLSearchParams({utm_source:'telegram',utm_medium:'social',utm_campaign:campaign});
export function createPacket({articleId='',videoId='',feed,latest}) {
  if ((!articleId&&!videoId)||(articleId&&!articlePattern.test(articleId))||(videoId&&!videoPattern.test(videoId))) throw new Error('Provide at least one valid published content ID');
  const article=articleId?feed.articles?.find(x=>x.id===articleId&&x.url===SITE+'/articles/'+articleId):null;
  const reviewed=videoId?feed.reviewedVideos?.find(x=>x.id===videoId&&x.url==='https://www.youtube.com/watch?v='+videoId):null;
  const upload=videoId&&latest?.source==='youtube-atom'?latest.videos?.find(x=>x.id===videoId):null;
  if (articleId&&(!article||!clean(article.title,300)))throw new Error('Article missing from published feed');
  if(videoId&&!reviewed&&!upload) throw new Error('Video not present in verified channel feed or reviewed archive');
  const title=clean(article?.title??upload?.title??reviewed?.title,300);
  if(!title)throw new Error('Verified title missing');
  const text=['JoyLab Research',title];
  const description=clean(article?.description??reviewed?.description,500);
  if(description)text.push(description);
  if(article)text.push('전문 칼럼: '+share('/articles/'+articleId,'research_article'));
  if(videoId)text.push('영상: https://www.youtube.com/watch?v='+videoId,'영상 아카이브: '+share('/briefing/videos','video_research'));
  const message=text.join('\n\n');
  return {version:1,destination:config.telegram.username,articleId,videoId,message,approvalHash:hash(config.telegram.username+'\n'+message),deliveryKey:hash(config.telegram.username+'\n'+articleId+'\n'+videoId)};
}
async function json(url,fetcher=fetch) {
  const res=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw new Error('Public source unavailable');
  return res.json();
}
export async function prepare(articleId,videoId,fetcher=fetch) {
  const feed=await json(SITE+'/media-feed.json',fetcher);
  const latest=videoId?await json(SITE+'/media-latest.json',fetcher).catch(()=>null):null;
  return createPacket({articleId,videoId,feed,latest});
}
export async function publish(packet,approvalHash,token,fetcher=fetch) {
  if(packet.destination!==config.telegram.username||!token||!approvalHash||approvalHash!==packet.approvalHash||approvalHash!==hash(packet.destination+'\n'+packet.message))throw new Error('Missing bot secret or exact draft approval');
  const call=async(method,payload)=>{
    let result;
    try {
      const response=await fetcher('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(10000)});
      result=await response.json();
      if(!response.ok||!result.ok)throw new Error('API error');
    } catch {throw new Error('Telegram '+method+' failed; do not retry a send until channel history is checked');}
    return result.result;
  };
  const bot=await call('getMe',{});
  const chat=await call('getChat',{chat_id:packet.destination});
  if(chat.type!=='channel'||'@'+String(chat.username).toLowerCase()!==packet.destination.toLowerCase())throw new Error('Unexpected destination channel');
  const member=await call('getChatMember',{chat_id:packet.destination,user_id:bot.id});
  if(member.status!=='administrator'||member.can_post_messages!==true)throw new Error('Bot has no channel posting permission');
  const sent=await call('sendMessage',{chat_id:packet.destination,text:packet.message,link_preview_options:{is_disabled:true}});
  if(!Number.isInteger(sent.message_id))throw new Error('Uncertain send receipt; verify channel history before any repeat');
  return {deliveryKey:packet.deliveryKey,approvalHash:packet.approvalHash,messageId:sent.message_id,channel:packet.destination,status:'sent'};
}
async function main(){
  const mode=process.argv[2];
  if(mode==='draft'){
    const packet=await prepare(process.env.MEDIA_ARTICLE_ID??'',process.env.MEDIA_VIDEO_ID??'');
    writeFileSync('telegram-draft.json',JSON.stringify(packet,null,2)+'\n');
    console.log(packet.message+'\n\nApproval SHA-256: '+packet.approvalHash+'\nDelivery key: '+packet.deliveryKey);
    if(process.env.GITHUB_OUTPUT) {
      const {appendFileSync}=await import('node:fs');
      appendFileSync(process.env.GITHUB_OUTPUT,'approval='+packet.approvalHash+'\nkey='+packet.deliveryKey+'\n');
    }
  }else if(mode==='send'){
    if(process.env.GITHUB_ACTIONS!=='true'||process.env.GITHUB_REF!=='refs/heads/main'||process.env.MEDIA_SEND_AUTHORIZED!=='true')throw new Error('Send requires approved main workflow');
    const packet=JSON.parse(readFileSync('telegram-draft.json','utf8'));
    const receipt=await publish(packet,process.env.MEDIA_APPROVAL_HASH,process.env.TELEGRAM_BOT_TOKEN);
    writeFileSync('telegram-receipt.json',JSON.stringify(receipt,null,2)+'\n');
    console.log('Confirmed Telegram message ID: '+receipt.messageId);
  }else throw new Error('Use draft or send');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
