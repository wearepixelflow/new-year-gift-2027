export type ThemeId = "wine-cream" | "midnight-gold" | "matcha-linen";

export interface WrappedStat {
  id: string;
  label: string;
  value: string;
}

export interface SoundtrackItem {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
}

export interface HighlightPhoto {
  id: string;
  url: string;
  caption: string;
}

export type BucketChoice = "pending" | "yes" | "later";

export interface BucketItem {
  id: string;
  text: string;
  choice: BucketChoice;
}

export type SongMode = "ambient" | "youtube" | "spotify";

export type AmbientTrackId = "musicbox" | "warm-piano" | "starlight";

export interface SongConfig {
  mode: SongMode;
  title: string;
  artist: string;
  url?: string;
  ambientTrack: AmbientTrackId;
}

export interface RecipientReply {
  message: string;
  createdAt: string;
}

export interface GiftCardData {
  id: string;
  theme: ThemeId;
  year: number;
  recapYear: number;
  senderName: string;
  recipientName: string;
  openerHero: string;
  introHeading: string;
  introBody: string;
  giftsHeading: string;
  giftsSubtitle: string;
  wrappedTitle: string;
  wrappedSubtitle: string;
  wrappedStats: WrappedStat[];
  soundtrackHeading: string;
  soundtrack: SoundtrackItem[];
  highlightsTitle: string;
  highlightsSubtitle: string;
  photos: HighlightPhoto[];
  bucketTitle: string;
  bucketSubtitle: string;
  bucketList: BucketItem[];
  letterHeading: string;
  letterSubtitle: string;
  song: SongConfig;
  letterBody: string;
  letterSignoff: string;
  ambientEnabledByDefault: boolean;
  allowRecipientReply: boolean;
  reply?: RecipientReply | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicGiftCard extends GiftCardData {}

export interface GiftCardDraft
  extends Omit<GiftCardData, "id" | "createdAt" | "updatedAt" | "reply"> {
  id?: string;
}

export interface ThemePalette {
  id: ThemeId;
  name: string;
  tagline: string;
  bg: string;
  bgDeep: string;
  bgGlow: string;
  paper: string;
  paperAlt: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  slotOuter: string;
  slotInner: string;
  tileBg: string;
  tileShadow: string;
  tileText: string;
  pillBg: string;
  pillBorder: string;
  bokeh: string;
  qrDark: string;
  qrLight: string;
}
