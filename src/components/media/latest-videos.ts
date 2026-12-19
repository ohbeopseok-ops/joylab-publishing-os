type Reviewed = {id:string;title:string;date:string;summary:string};
type Upload = {id:string;title:string;published:string};
const isUpload = (v:unknown):v is Upload => {
  if (!v || typeof v !== 'object') return false;
  const x=v as Upload;
  return typeof x.id==='string' && /^[A-Za-z0-9_-]{11}$/.test(x.id) &&
    typeof x.title==='string' && !!x.title && x.title.length<=300 &&
    typeof x.published==='string' && Number.isFinite(Date.parse(x.published));
};
const dateLabel = (value:string) => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value)).replaceAll('-','.');
export async function updateMediaSections() {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-media-videos]'));
  if (!sections.length) return;
  try {
    const response = await fetch('/__media/latest.json',{signal:AbortSignal.timeout(8000)});
    if (!response.ok) return;
    const data = await response.json();
    if (data.source !== 'youtube-atom' || !Array.isArray(data.videos)) return;
    const uploads:Upload[] = data.videos.filter(isUpload);
    if (!uploads.length) return;
    for (const section of sections) {
      const reviewed:Reviewed[] = JSON.parse(section.querySelector('[data-reviewed]')!.textContent!);
      const known = new Map(reviewed.map(v=>[v.id,v]));
      const home = section.dataset.home==='true';
      const items = [...new Map(uploads.map(v=>[v.id,v])).values()].filter(v=>home || !known.has(v.id)).slice(0,home?3:15);
      if (!items.length) continue;
      const template = section.querySelector<HTMLTemplateElement>('[data-media-card]')!;
      const grid = section.querySelector('[data-media-cards]')!;
      const fragment = document.createDocumentFragment();
      for (const v of items) {
        const card = template.content.cloneNode(true) as DocumentFragment;
        const url = 'https://www.youtube.com/watch?v='+v.id;
        const watch=card.querySelector<HTMLAnchorElement>('[data-media-watch]')!; watch.href=url; watch.setAttribute('aria-label',v.title+' 영상 보기');
        const title = card.querySelector<HTMLAnchorElement>('[data-media-title]')!;
        title.href=url; title.textContent=v.title;
        card.querySelector<HTMLImageElement>('img')!.src='https://img.youtube.com/vi/'+v.id+'/hqdefault.jpg';
        card.querySelector('[data-media-date]')!.textContent=dateLabel(v.published);
        card.querySelector('[data-media-summary]')!.textContent=known.get(v.id)?.summary ?? '요약 준비 중입니다.';
        fragment.append(card);
      }
      grid.replaceChildren(fragment);
      section.querySelector('[data-media-status]')!.textContent=home?'유튜브 채널 최신 공개 영상':'유튜브 채널 최신 공개 영상 · 요약 검토 전';
      // Keep the existing archive's four-axis filter independent.
      if (!home) {
        const sync=()=>{section.hidden=!document.querySelector('#video-grid [data-reset-filters]')?.hasAttribute('hidden'); section.style.display=section.hidden?'none':'';};
        document.addEventListener('joylab:video-filter',sync);
        sync();
      }
    }
  } catch { /* reviewed static cards remain available */ }
}
