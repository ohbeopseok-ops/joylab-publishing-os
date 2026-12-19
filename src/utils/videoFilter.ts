import type { VideoItem } from '../data/videoArchive';
export const PAGE_SIZE = 6;
export const ALL = '전체';
export interface Filters {query:string;category:string;series:string;topic:string}
export const initialFilters = ():Filters => ({query:'',category:ALL,series:ALL,topic:ALL});
export function filterVideos(videos:VideoItem[], filters:Filters) {
  const terms=filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return videos.filter(v=>{
    const haystack=[v.title,v.series??'',...(v.tags??[])].join(' ').toLowerCase();
    return (filters.category===ALL||v.category===filters.category)
      &&(filters.series===ALL||v.series===filters.series)
      &&(filters.topic===ALL||v.tags?.includes(filters.topic))
      &&terms.every(t=>haystack.includes(t));
  });
}
