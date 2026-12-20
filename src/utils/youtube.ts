export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@JoyLabResearchKR';

export const youtubeSearchUrl = (keyword: string) =>
  `${YOUTUBE_CHANNEL_URL}/search?query=${encodeURIComponent(keyword)}`;

export const resolveVideoUrl = (youtubeUrl: string | undefined, keyword: string) =>
  youtubeUrl && youtubeUrl.trim().length > 0 ? youtubeUrl : youtubeSearchUrl(keyword);

export function extractYouTubeVideoId(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return undefined;
    let id: string | undefined;
    if (url.hostname === 'youtu.be') {
      id = url.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') {
        const ids = url.searchParams.getAll('v');
        if (ids.length === 1) id = ids[0];
      } else {
        id = url.pathname.match(/^\/(?:shorts|embed)\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
      }
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}
