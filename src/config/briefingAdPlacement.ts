import { AD_PLACEMENT } from './adPlacement';
export const BRIEFING_AD_PLACEMENT = {
  enabled: AD_PLACEMENT.enabled,
  clientId: AD_PLACEMENT.publisherClientId,
  slots: {
    'ad-briefing-1':'',
    'ad-briefing-2':'',
    'ad-etf-1':'',
    'ad-etf-2':'',
    'ad-videos-1':'',
    'ad-videos-2':''
  }
} as const;
