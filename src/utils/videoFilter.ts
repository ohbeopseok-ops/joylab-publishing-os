import type { VideoItem } from '../data/videoArchive';
export const PAGE_SIZE = 6;
export const ALL = '전체';
export interface Filters {query:string;category:string;series:string;topic:string}
export const initialFilters = ():Filters => ({query:'',category:ALL,series:ALL,topic:ALL});
/** 예약 공개 가드: publishAt이 미래인 항목은 공개 시각 전까지 숨긴다. 판정은 호출 시점(브라우저) 날짜 기준이라 재빌드 없이 공개 시각에 나타난다. */
export const isPublished = (video:VideoItem, now:number = Date.now()) =>
  !video.publishAt || Date.parse(video.publishAt) <= now;
export function filterVideos(videos:VideoItem[], filters:Filters, now:number = Date.now()) {
  const terms=filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return videos.filter(v=>{
    const haystack=[v.title,v.series??'',...(v.tags??[])].join(' ').toLowerCase();
    return isPublished(v,now)
      &&(filters.category===ALL||v.category===filters.category)
      &&(filters.series===ALL||v.series===filters.series)
      &&(filters.topic===ALL||v.tags?.includes(filters.topic))
      &&terms.every(t=>haystack.includes(t));
  });
}
