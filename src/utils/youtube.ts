export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@JoyLabResearchKR';

export const youtubeSearchUrl = (keyword: string) =>
  `${YOUTUBE_CHANNEL_URL}/search?query=${encodeURIComponent(keyword)}`;

export const resolveVideoUrl = (youtubeUrl: string | undefined, keyword: string) =>
  youtubeUrl && youtubeUrl.trim().length > 0 ? youtubeUrl : youtubeSearchUrl(keyword);