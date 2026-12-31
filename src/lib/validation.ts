import { z } from "zod";

export const themeIdSchema = z.enum([
  "wine-cream",
  "midnight-gold",
  "matcha-linen",
]);

export const wrappedStatSchema = z.object({
  id: z.string().min(1).max(60),
  label: z.string().min(1).max(80),
  value: z.string().min(1).max(120),
});

export const soundtrackItemSchema = z.object({
  id: z.string().min(1).max(60),
  title: z.string().min(1).max(80),
  artist: z.string().max(80).default(""),
  coverUrl: z.string().max(400_000).default(""),
});

export const highlightPhotoSchema = z.object({
  id: z.string().min(1).max(60),
  url: z.string().min(1).max(1_500_000),
  caption: z.string().max(180).default(""),
});

export const bucketItemSchema = z.object({
  id: z.string().min(1).max(60),
  text: z.string().min(1).max(140),
  choice: z.enum(["pending", "yes", "later"]).default("pending"),
});

export const songConfigSchema = z.object({
  mode: z.enum(["ambient", "youtube", "spotify"]),
  title: z.string().min(1).max(100),
  artist: z.string().max(80).default(""),
  url: z.string().max(400).optional(),
  ambientTrack: z.enum(["musicbox", "warm-piano", "starlight"]).default("warm-piano"),
});

export const giftDraftSchema = z.object({
  theme: themeIdSchema.default("wine-cream"),
  year: z.number().int().min(2025).max(2099).default(2027),
  recapYear: z.number().int().min(2024).max(2098).default(2026),
  senderName: z.string().min(1).max(60),
  recipientName: z.string().min(1).max(60),
  openerHero: z.string().min(1).max(40).default("happy new year"),
  introHeading: z.string().min(1).max(80),
  introBody: z.string().min(1).max(1000),
  giftsHeading: z.string().min(1).max(24).default("GIFTS"),
  giftsSubtitle: z.string().max(80).default("nothing new, still you"),
  wrappedTitle: z.string().min(1).max(40).default("Wrapped"),
  wrappedSubtitle: z.string().max(100).default("A little recap & stats from last year"),
  wrappedStats: z.array(wrappedStatSchema).min(1).max(6),
  soundtrackHeading: z.string().max(100).default("OUR TOP THREE SOUNDTRACK OF 2026"),
  soundtrack: z.array(soundtrackItemSchema).max(3),
  highlightsTitle: z.string().min(1).max(40).default("Highlights"),
  highlightsSubtitle: z.string().max(100).default("my favorite photos from 2026"),
  photos: z.array(highlightPhotoSchema).min(1).max(8),
  bucketTitle: z.string().min(1).max(40).default("Bucket list"),
  bucketSubtitle: z.string().max(100).default("Our shared goals this New Year"),
  bucketList: z.array(bucketItemSchema).min(1).max(14),
  letterHeading: z.string().min(1).max(80),
  letterSubtitle: z.string().max(100).default("play the song and read the letter"),
  song: songConfigSchema,
  letterBody: z.string().min(1).max(4000),
  letterSignoff: z.string().min(1).max(100),
  ambientEnabledByDefault: z.boolean().default(true),
  allowRecipientReply: z.boolean().default(true),
});

export const bucketUpdateSchema = z.object({
  itemId: z.string().min(1).max(60),
  choice: z.enum(["pending", "yes", "later"]),
});

export const replyCreateSchema = z.object({
  message: z.string().trim().min(1).max(600),
});
