"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Gift, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { ambientEngine } from "@/lib/ambient-audio";
import { getTheme } from "@/lib/themes";
import type { BucketChoice, GiftCardData, RecipientReply } from "@/lib/types";
import { Backdrop } from "./Backdrop";
import { PetalDrift } from "./PetalDrift";
import { ReceiptShell } from "./ReceiptShell";
import { StarSealButton } from "./StarSealButton";
import { LuxuryPillButton } from "./LuxuryPillButton";
import {
  HairlineStarDivider,
  LabelWithLines,
  NameFlourish,
  OutlineHeart,
} from "./Ornament";
import { WrappedView } from "./WrappedView";
import { HighlightsView } from "./HighlightsView";
import { BucketListView } from "./BucketListView";
import { LetterView } from "./LetterView";

type Stage = "cover" | "intro" | "menu" | "wrapped" | "highlights" | "bucket" | "letter";

interface GiftExperienceProps {
  initialCard: GiftCardData;
  embedded?: boolean;
  startAt?: Stage;
}

export function GiftExperience({
  initialCard,
  embedded = false,
  startAt = "cover",
}: GiftExperienceProps) {
  const [card, setCard] = useState<GiftCardData>(initialCard);
  const [stage, setStage] = useState<Stage>(startAt);
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [petalBurst, setPetalBurst] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    setCard(initialCard);
  }, [initialCard]);

  useEffect(() => {
    return () => {
      if (!embedded) ambientEngine.stop();
    };
  }, [embedded]);

  // Subtle petal burst right as opener finishes revealing
  useEffect(() => {
    if (embedded || stage !== "cover") return;
    const t = setTimeout(() => setPetalBurst((b) => b + 1), 900);
    return () => clearTimeout(t);
  }, [embedded, stage, replayKey]);

  const theme = getTheme(card.theme);
  const yearDigits = String(card.year).padStart(4, "0").slice(0, 4).split("");

  const tileMeta: Array<{
    key: "wrapped" | "highlights" | "bucket" | "letter";
    digit: string;
    label: string;
  }> = [
    { key: "wrapped", digit: yearDigits[0], label: `${card.recapYear} Recap` },
    { key: "highlights", digit: yearDigits[1], label: "Photos" },
    { key: "bucket", digit: yearDigits[2], label: "Bucket List" },
    { key: "letter", digit: yearDigits[3], label: "Letter" },
  ];

  function openTile(key: "wrapped" | "highlights" | "bucket" | "letter") {
    setVisited((prev) => ({ ...prev, [key]: true }));
    setStage(key);
    if (key === "highlights") setPetalBurst((b) => b + 1);
    if (!embedded) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleOpenFromCover() {
    if (!embedded) {
      ambientEngine.playSealCue();
      if (card.ambientEnabledByDefault && !ambientPlaying) {
        const started = ambientEngine.start(card.song.ambientTrack);
        setAmbientPlaying(started);
      }
    }
    setIntroDone(false);
    setStage("intro");
  }

  function handleToggleAmbient() {
    const playing = ambientEngine.toggle(card.song.ambientTrack);
    setAmbientPlaying(playing);
  }

  function handleStopAmbient() {
    ambientEngine.stop();
    setAmbientPlaying(false);
  }

  function handleBucketItemChange(itemId: string, choice: BucketChoice) {
    setCard((prev) => ({
      ...prev,
      bucketList: prev.bucketList.map((item) =>
        item.id === itemId ? { ...item, choice } : item
      ),
    }));
  }

  function handleReplySaved(reply: RecipientReply) {
    setCard((prev) => ({ ...prev, reply }));
  }

  const introParagraphs = card.introBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  // Split intro heading cleanly for two-tone flourish (e.g. "Happy New Year," + "Maya")
  const headingParts = card.introHeading.includes(",")
    ? [
        card.introHeading.slice(0, card.introHeading.indexOf(",") + 1),
        card.introHeading.slice(card.introHeading.indexOf(",") + 1).trim(),
      ]
    : [card.introHeading, ""];

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center px-3 sm:px-5 ${
        embedded ? "py-4" : "min-h-dvh py-7 sm:py-10"
      }`}
    >
      {!embedded && <Backdrop theme={theme} />}

      {/* Interactive falling rose petals — calm everywhere, bloom on Photos! */}
      {!embedded && (
        <PetalDrift
          themeId={card.theme}
          mode={stage === "highlights" ? "bloom" : "calm"}
          burstKey={petalBurst}
        />
      )}

      <div className="relative z-10 w-full max-w-[404px]">
        <AnimatePresence mode="wait">
          {/* CARD 1: SIGNATURE OPENER WITH SILK RIBBONS & RUBY MEDALLION */}
          {stage === "cover" && (
            <motion.div
              key={`cover-${replayKey}`}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.28 }}
            >
              <ReceiptShell theme={theme} ribbons animateReveal>
                <div className="flex min-h-[470px] flex-col items-center justify-between pt-8 pb-3 text-center">
                  <div className="w-full space-y-5 pt-3">
                    <LabelWithLines
                      text={`FOR ${(card.recipientName || "YOU").toUpperCase()}`}
                      theme={theme}
                    />

                    <div className="space-y-1 pt-1">
                      <h1 className="font-serif text-[46px] leading-[1.03] font-medium tracking-[-0.015em] sm:text-[52px]">
                        <span style={{ color: theme.ink }}>Happy</span>
                        <br />
                        <span style={{ color: theme.accent }}>New Year</span>
                      </h1>
                      <p
                        className="pt-1 font-serif text-[42px] leading-none font-normal tracking-[0.14em] tabular-nums sm:text-[46px]"
                        style={{ color: theme.inkMuted }}
                      >
                        {card.year}
                      </p>
                    </div>

                    <HairlineStarDivider theme={theme} />

                    <p
                      className="mx-auto max-w-[260px] font-serif text-[16px] leading-[1.52] italic"
                      style={{ color: theme.ink }}
                    >
                      May this year bring you happiness, warmth, and endless joy.
                    </p>

                    <OutlineHeart color={theme.inkMuted} size={15} />
                  </div>

                  <div className="mt-5 flex flex-col items-center gap-2">
                    <StarSealButton
                      theme={theme}
                      onClick={handleOpenFromCover}
                      label="Tap to open"
                      pulse
                    />
                    <span
                      className="font-sans text-[12px] font-medium tracking-[0.06em]"
                      style={{ color: theme.inkMuted }}
                    >
                      Tap to open
                    </span>
                  </div>
                </div>
              </ReceiptShell>

              {embedded && (
                <button
                  type="button"
                  onClick={() => setReplayKey((n) => n + 1)}
                  className="mx-auto mt-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/28 px-3.5 py-1 font-sans text-[11px] text-[#f5efe3]/80 backdrop-blur-sm hover:bg-black/45"
                >
                  <RotateCcw className="h-3 w-3" />
                  Replay reveal
                </button>
              )}
            </motion.div>
          )}

          {/* CARD 2: INTRO NOTE WITH CALLIGRAPHIC NAME FLOURISH & GOLD-RIMMED PILL */}
          {stage === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.34 }}
            >
              <ReceiptShell theme={theme}>
                <div
                  onClick={() => setIntroDone(true)}
                  className="flex min-h-[455px] cursor-pointer flex-col items-center justify-between py-4 text-center"
                >
                  <div className="w-full space-y-5">
                    <LabelWithLines
                      text={`FROM ${(card.senderName || "ME").toUpperCase()}`}
                      theme={theme}
                    />

                    <div>
                      <h2
                        className="font-serif text-[32px] leading-[1.12] font-semibold tracking-[-0.01em] sm:text-[36px]"
                        style={{ color: theme.ink }}
                      >
                        {headingParts[0]}
                        {headingParts[1] && (
                          <>
                            <br />
                            <span style={{ color: theme.accent }}>
                              {headingParts[1]}
                            </span>
                          </>
                        )}
                      </h2>
                      {headingParts[1] && <NameFlourish color={theme.accent} />}
                    </div>

                    <div className="space-y-4 px-1 pt-1">
                      {introParagraphs.map((para, i) => (
                        <motion.p
                          key={i}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: introDone ? 0 : 0.14 + i * 0.25,
                            duration: introDone ? 0.12 : 0.45,
                          }}
                          className="font-serif text-[16.5px] leading-[1.68]"
                          style={{ color: theme.ink }}
                        >
                          {para}
                        </motion.p>
                      ))}
                    </div>

                    <div className="pt-1">
                      <OutlineHeart color={theme.inkMuted} size={15} />
                    </div>
                  </div>

                  <div
                    className="mt-7 w-full"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <LuxuryPillButton
                      theme={theme}
                      fullWidth
                      onClick={() => setStage("menu")}
                      icon={<Gift className="h-[18px] w-[18px] stroke-[1.7]" />}
                      trailing={<ChevronRight className="h-4 w-4" />}
                    >
                      Open your gifts
                    </LuxuryPillButton>
                  </div>
                </div>
              </ReceiptShell>
            </motion.div>
          )}

          {/* CARD 3: 2 0 2 7 LUXURY JEWEL GIFT MENU */}
          {stage === "menu" && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32 }}
              className="space-y-4"
            >
              <ReceiptShell theme={theme}>
                <div className="py-2 text-center">
                  <LabelWithLines text={`${card.year} EDITION`} theme={theme} />

                  <h2
                    className="mt-3 font-serif text-[32px] leading-tight font-semibold sm:text-[36px]"
                    style={{ color: theme.ink }}
                  >
                    Open your{" "}
                    <span style={{ color: theme.accent }}>gifts</span>
                  </h2>
                  <p
                    className="mt-1 font-serif text-[15px] italic"
                    style={{ color: theme.inkMuted }}
                  >
                    Tap each card to read ♡
                  </p>

                  {/* 2×2 Glossy Oxblood Jewel Tiles */}
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {tileMeta.map((tile, idx) => {
                      const isVisited = Boolean(visited[tile.key]);
                      return (
                        <motion.button
                          key={tile.key}
                          type="button"
                          onClick={() => openTile(tile.key)}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: 0.05 * idx,
                            type: "spring",
                            stiffness: 260,
                            damping: 22,
                          }}
                          whileTap={{ scale: 0.96 }}
                          className="relative flex aspect-[0.86] flex-col items-center justify-between rounded-[16px] p-[1.5px] shadow-[0_12px_24px_rgba(32,6,10,0.3)] transition-transform hover:-translate-y-0.5 focus:outline-none"
                          style={{
                            background: `linear-gradient(145deg, ${theme.accentSoft}dd 0%, ${theme.accentSoft}40 52%, ${theme.accentSoft}bb 100%)`,
                          }}
                        >
                          <div
                            className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[14.5px] px-2 pt-3 pb-3.5"
                            style={{
                              background: `linear-gradient(165deg, ${theme.accent} 0%, ${theme.tileBg} 46%, ${theme.tileShadow} 100%)`,
                              boxShadow: "inset 0 1px 0 rgba(255,235,210,0.25)",
                            }}
                          >
                            <div className="flex h-4 w-full items-center justify-end pr-0.5">
                              {isVisited && (
                                <span
                                  className="flex h-5 w-5 items-center justify-center rounded-full"
                                  style={{
                                    backgroundColor: theme.tileText,
                                    color: theme.tileShadow,
                                  }}
                                  title="Read"
                                >
                                  <Check className="h-3 w-3 stroke-[3]" />
                                </span>
                              )}
                            </div>

                            <span
                              className="font-serif text-[58px] leading-none font-medium tabular-nums sm:text-[62px]"
                              style={{
                                color: theme.tileText,
                                textShadow: "0 2px 10px rgba(0,0,0,0.35)",
                              }}
                            >
                              {tile.digit}
                            </span>

                            <span
                              className="font-sans text-[12px] font-medium tracking-[0.02em]"
                              style={{ color: theme.paper }}
                            >
                              {tile.label}
                            </span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </ReceiptShell>

              <div className="flex flex-col items-center gap-2">
                {!embedded && (
                  <button
                    type="button"
                    onClick={handleToggleAmbient}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/18 bg-black/32 px-4 font-sans text-[12px] text-[#f5efe3]/88 backdrop-blur-md hover:bg-black/45"
                  >
                    {ambientPlaying ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5 opacity-70" />
                    )}
                    {ambientPlaying ? "Music on" : "Music off"}
                  </button>
                )}
                <p className="font-sans text-[11.5px] text-[#f5efe3]/60">
                  From {card.senderName || "me"}
                </p>
              </div>
            </motion.div>
          )}

          {/* CARD 4: 2026 RECAP */}
          {stage === "wrapped" && (
            <motion.div
              key="wrapped"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <ReceiptShell theme={theme}>
                <WrappedView
                  card={card}
                  theme={theme}
                  onBack={() => setStage("menu")}
                />
              </ReceiptShell>
            </motion.div>
          )}

          {/* CARD 5: PHOTOS */}
          {stage === "highlights" && (
            <motion.div
              key="highlights"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <ReceiptShell theme={theme}>
                <HighlightsView
                  card={card}
                  theme={theme}
                  onBack={() => setStage("menu")}
                  onSwipe={() => setPetalBurst((b) => b + 1)}
                />
              </ReceiptShell>
            </motion.div>
          )}

          {/* CARD 6: BUCKET LIST */}
          {stage === "bucket" && (
            <motion.div
              key="bucket"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <ReceiptShell theme={theme}>
                <BucketListView
                  card={card}
                  theme={theme}
                  onBack={() => setStage("menu")}
                  onBucketItemChange={handleBucketItemChange}
                />
              </ReceiptShell>
            </motion.div>
          )}

          {/* CARD 7: LETTER */}
          {stage === "letter" && (
            <motion.div
              key="letter"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <ReceiptShell theme={theme}>
                <LetterView
                  card={card}
                  theme={theme}
                  onBack={() => setStage("menu")}
                  ambientPlaying={ambientPlaying}
                  onToggleAmbient={handleToggleAmbient}
                  onStopAmbient={handleStopAmbient}
                  onReplySaved={handleReplySaved}
                />
              </ReceiptShell>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
