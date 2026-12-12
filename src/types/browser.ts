export type StudioView = 'dual' | 'phone' | 'car' | 'setup';

export type QuotaTier = 'normal' | 'balanced' | 'ultra_text';

export type PhoneScreen = 'home' | 'page' | 'favorites';

export type CarScreen = 'launcher' | 'browser' | 'favorites';

export type CarGear = 'parked' | 'driving';

export interface FavoriteItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  monogram: string;
  accentHex: string;
  pinnedToPhone: boolean;
  pinnedToCar: boolean;
  isQuick: boolean;
}

export interface SampleArticleBlock {
  heading: string;
  body: string;
  imageLabel?: string;
  imageSavedKb?: number;
}

export interface SampleSite {
  domain: string;
  url: string;
  title: string;
  category: string;
  publishedAt: string;
  readMinutes: number;
  originalKb: number;
  balancedKb: number;
  ultraTextKb: number;
  adsCount: number;
  trackersCount: number;
  adBannerText: string;
  adSponsorName: string;
  summaryForAudio: string;
  isVideoPortal?: boolean;
  channelName?: string;
  videoDuration?: string;
  blocks: SampleArticleBlock[];
}

export interface SunBrowserSettings {
  adBlockEnabled: boolean;
  quotaTier: QuotaTier;
  blockImages: boolean;
  javascriptEnabled: boolean;
  readerMode: boolean;
  desktopUserAgent: boolean;
  carGear: CarGear;
  autoReadOnDrive: boolean;
  bypassDrivingLock: boolean;
}

export interface BrowserSessionStats {
  totalAdsBlocked: number;
  totalTrackersBlocked: number;
  totalDataSavedMb: number;
  pagesLoaded: number;
}
