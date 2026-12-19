import mediaChannel from '../config/media-channel.json';
import { getCollection } from 'astro:content';
import { videos } from '../data/videoArchive';

export async function GET() {
  const articles = (await getCollection('articles'))
    .filter(x=>!x.data.draft)
    .sort((a,b)=>b.data.publishedAt.valueOf()-a.data.publishedAt.valueOf())
    .slice(0,20)
    .map(x=>({type:'article',id:x.id,title:x.data.title,description:x.data.description,published:x.data.publishedAt.toISOString(),url:'https://aijoylab.kr/articles/'+x.id}));
  const reviewedVideos = videos.flatMap(v=>{
    const id = v.youtubeUrl?.match(/^https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})$/)?.[1];
    return id?[{type:'reviewed-video',id,title:v.title,description:v.summary,published:v.date,url:'https://www.youtube.com/watch?v='+id,archive:'https://aijoylab.kr/briefing/videos'}]:[];
  });
  return new Response(JSON.stringify({version:1,channel:mediaChannel.telegram.url,latestUploads:'https://aijoylab.kr/media-latest.json',articles,reviewedVideos}),{headers:{'Content-Type':'application/json; charset=utf-8'}});
}
