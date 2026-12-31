"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Pause, Play, Send } from "lucide-react";
import { extractSpotifyEmbedUrl, extractYouTubeId } from "@/lib/media";
import type { GiftCardData, RecipientReply, ThemePalette } from "@/lib/types";
import { StarSealButton } from "./StarSealButton";
import { LuxuryPillButton } from "./LuxuryPillButton";
import { HairlineStarDivider } from "./Ornament";

interface LetterViewProps {
  card: GiftCardData;
  theme: ThemePalette;
  onBack: () => void;
  ambientPlaying: boolean;
  onToggleAmbient: () => void;
  onStopAmbient: () => void;
  onReplySaved: (reply: RecipientReply) => void;
}

const CONFETTI = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  angle: (i / 14) * Math.PI * 2,
  dist: 48 + (i % 3) * 24,
  rot: (i % 2 === 0 ? 1 : -1) * (80 + (i % 3) * 50),
}));

export function LetterView({
  card,
  theme,
  onBack,
  ambientPlaying,
  onToggleAmbient,
  onStopAmbient,
  onReplySaved,
}: LetterViewProps) {
  const [embedOpen, setEmbedOpen] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const ytId =
    card.song.mode === "youtube" && card.song.url
      ? extractYouTubeId(card.song.url)
      : null;
  const spotifyUrl =
    card.song.mode === "spotify" && card.song.url
      ? extractSpotifyEmbedUrl(card.song.url)
      : null;

  const hasEmbed = Boolean(ytId || spotifyUrl);
  const isPlaying = hasEmbed ? embedOpen : ambientPlaying;

  function handlePlayerClick() {
    if (hasEmbed) {
      if (!embedOpen) onStopAmbient();
      setEmbedOpen((prev) => !prev);
    } else {
      onToggleAmbient();
    }
  }

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    const msg = replyText.trim();
    if (!msg) return;
    setSending(true);
    setReplyError(null);
    try {
      const res = await fetch(`/api/gifts/${encodeURIComponent(card.id)}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReplyError(data.error || "Could not send note.");
      } else if (data.reply) {
        onReplySaved(data.reply);
        setReplyText("");
        setReplyOpen(false);
      }
    } catch {
      setReplyError("Network hiccup. Please try again.");
    } finally {
      setSending(false);
    }
  }

  const paragraphs = card.letterBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5 pr-6">
          <span
            className="shrink-0 font-sans text-[10px] font-medium uppercase tracking-[0.26em]"
            style={{ color: theme.inkMuted }}
          >
            JUST FOR YOU
          </span>
          <span
            className="h-px flex-1 opacity-30"
            style={{ backgroundColor: theme.accentSoft }}
          />
        </div>

        <h2 className="font-serif text-[34px] leading-tight font-semibold tracking-[-0.015em]">
          <span style={{ color: theme.accent }}>My</span>{" "}
          <span style={{ color: theme.ink }}>Letter</span>
        </h2>
      </div>

      {/* Compact gold-bordered spinning vinyl bar */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={handlePlayerClick}
          className="flex w-full items-center gap-3.5 rounded-[14px] border p-3 text-left transition-colors active:scale-[0.99]"
          style={{
            borderColor: `${theme.accentSoft}66`,
            backgroundColor: "rgba(255,255,255,0.52)",
          }}
        >
          <div
            className={`relative h-12 w-12 shrink-0 rounded-full bg-[#141111] shadow-[0_4px_12px_rgba(0,0,0,0.3)] ${
              isPlaying ? "animate-vinyl-spin" : "animate-vinyl-paused"
            }`}
            style={{
              backgroundImage:
                "conic-gradient(from 40deg, rgba(255,255,255,0.16) 0deg, transparent 40deg, transparent 180deg, rgba(255,255,255,0.12) 220deg, transparent 360deg), repeating-radial-gradient(circle at center, #141111 0px, #141111 2px, #282323 3px, #141111 4px)",
            }}
          >
            <div
              className="absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/15"
              style={{ backgroundColor: theme.accent }}
            >
              <div className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#141111]" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p
              className="truncate font-serif text-[17px] font-semibold"
              style={{ color: theme.ink }}
            >
              {card.song.title}
            </p>
            <p
              className="truncate font-sans text-[12px]"
              style={{ color: theme.inkMuted }}
            >
              {hasEmbed
                ? card.song.mode === "youtube"
                  ? "Tap to play on YouTube"
                  : "Tap to play on Spotify"
                : isPlaying
                ? "Playing now"
                : "Tap to play"}
            </p>
          </div>

          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-md"
            style={{
              background: `linear-gradient(180deg, ${theme.accent} 0%, ${theme.tileShadow} 100%)`,
              color: theme.paper,
            }}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 translate-x-[1px] fill-current" />
            )}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {embedOpen && hasEmbed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden rounded-[12px] bg-black/85 shadow-lg"
            >
              {ytId ? (
                <div className="aspect-video w-full">
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`}
                    title={card.song.title}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              ) : spotifyUrl ? (
                <iframe
                  src={spotifyUrl}
                  title={card.song.title}
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="h-[152px] w-full"
                />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Warm serif letter */}
      <div className="space-y-4 px-0.5">
        {paragraphs.map((para, idx) => (
          <p
            key={idx}
            className="font-serif text-[16.5px] leading-[1.72]"
            style={{ color: theme.ink }}
          >
            {para}
          </p>
        ))}

        <p
          className="pt-1 font-serif text-[18px] font-semibold italic"
          style={{ color: theme.accent }}
        >
          {card.letterSignoff}
        </p>
      </div>

      <HairlineStarDivider theme={theme} />

      {/* Wax seal + Reply link + signature back pill */}
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          <AnimatePresence>
            {sealed &&
              CONFETTI.map((c) => (
                <motion.span
                  key={c.id}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                  animate={{
                    x: Math.cos(c.angle) * c.dist,
                    y: Math.sin(c.angle) * c.dist,
                    scale: [0, 1.1, 0.7],
                    opacity: [1, 1, 0],
                    rotate: c.rot,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="pointer-events-none absolute top-1/2 left-1/2 h-2 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-[1px]"
                  style={{
                    backgroundColor:
                      c.id % 3 === 0
                        ? theme.accent
                        : c.id % 3 === 1
                        ? theme.accentSoft
                        : "#e6adb3",
                  }}
                />
              ))}
          </AnimatePresence>

          <StarSealButton
            theme={theme}
            size="sm"
            label="Save this memory"
            onClick={() => {
              setSealed(false);
              setTimeout(() => setSealed(true), 20);
            }}
          />
        </div>

        {sealed && (
          <p
            className="font-serif text-[14px] font-medium italic"
            style={{ color: theme.accent }}
          >
            Cheers to {card.year} ♡
          </p>
        )}

        {card.allowRecipientReply && (
          <div className="w-full text-center">
            {card.reply ? (
              <div
                className="rounded-[12px] border px-4 py-3 text-center"
                style={{
                  borderColor: `${theme.accentSoft}55`,
                  backgroundColor: "rgba(255,255,255,0.52)",
                }}
              >
                <p
                  className="inline-flex items-center gap-1 font-sans text-[11.5px] font-semibold"
                  style={{ color: theme.accent }}
                >
                  <Check className="h-3.5 w-3.5" />
                  Reply sent
                </p>
                <p
                  className="mt-1 font-serif text-[14.5px] italic"
                  style={{ color: theme.ink }}
                >
                  &ldquo;{card.reply.message}&rdquo;
                </p>
              </div>
            ) : !replyOpen ? (
              <button
                type="button"
                onClick={() => setReplyOpen(true)}
                className="font-sans text-[12.5px] font-medium underline underline-offset-4 transition-opacity hover:opacity-70"
                style={{ color: theme.inkMuted }}
              >
                Reply with a note
              </button>
            ) : (
              <form
                onSubmit={submitReply}
                className="space-y-2.5 rounded-[14px] border p-3 text-left"
                style={{
                  borderColor: `${theme.accentSoft}66`,
                  backgroundColor: "rgba(255,255,255,0.65)",
                }}
              >
                <textarea
                  rows={3}
                  maxLength={600}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Write back to ${card.senderName || "them"}...`}
                  className="w-full resize-none rounded-[10px] border bg-white px-3 py-2 font-sans text-[15px] focus:outline-none"
                  style={{ borderColor: `${theme.ink}20`, color: theme.ink }}
                />
                {replyError && (
                  <p className="font-sans text-[11.5px] text-red-700">{replyError}</p>
                )}
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReplyOpen(false)}
                    className="min-h-[38px] rounded-full px-3 font-sans text-[12px] opacity-70"
                    style={{ color: theme.ink }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sending || !replyText.trim()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 font-sans text-[12px] font-semibold disabled:opacity-45"
                    style={{ backgroundColor: theme.tileBg, color: theme.paper }}
                  >
                    <Send className="h-3.5 w-3.5" />
                    {sending ? "Sending..." : "Send"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className="flex w-full justify-center pt-1">
          <LuxuryPillButton
            theme={theme}
            fullWidth
            onClick={onBack}
            icon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to gifts
          </LuxuryPillButton>
        </div>
      </div>
    </div>
  );
}
