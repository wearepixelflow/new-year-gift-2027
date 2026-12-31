"use client";

import { useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import type { GiftCardData, ThemePalette } from "@/lib/types";
import { LuxuryPillButton } from "./LuxuryPillButton";

interface HighlightsViewProps {
  card: GiftCardData;
  theme: ThemePalette;
  onBack: () => void;
  onSwipe?: () => void;
}

const TILTS = [-2, 1.5, -1.2, 2, -1.6, 1.2, -1.8, 1.4];

export function HighlightsView({
  card,
  theme,
  onBack,
  onSwipe,
}: HighlightsViewProps) {
  const photos = card.photos;
  const [[index, direction], setPage] = useState<[number, number]>([0, 0]);

  const count = photos.length;
  const current = photos[index] ?? photos[0];
  const tilt = TILTS[index % TILTS.length];
  const shortYear = String(card.recapYear).slice(-2);

  function paginate(nextDir: number) {
    if (count <= 1) return;
    const next = (index + nextDir + count) % count;
    setPage([next, nextDir]);
    onSwipe?.();
  }

  function jumpTo(target: number) {
    if (target === index) return;
    setPage([target, target > index ? 1 : -1]);
    onSwipe?.();
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -48 || info.velocity.x < -260) {
      paginate(1);
    } else if (info.offset.x > 48 || info.velocity.x > 260) {
      paginate(-1);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5 pr-6">
          <span
            className="shrink-0 font-sans text-[10px] font-medium uppercase tracking-[0.26em]"
            style={{ color: theme.inkMuted }}
          >
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <span
            className="h-px flex-1 opacity-30"
            style={{ backgroundColor: theme.accentSoft }}
          />
        </div>

        <h2 className="font-serif text-[34px] leading-tight font-semibold tracking-[-0.015em]">
          <span style={{ color: theme.accent }}>Our</span>{" "}
          <span style={{ color: theme.ink }}>Photos</span>
        </h2>
        <p
          className="font-serif text-[15px] italic"
          style={{ color: theme.inkMuted }}
        >
          {card.highlightsSubtitle || `My favorites from ${card.recapYear}`} ♡
        </p>
      </div>

      {/* Taped Polaroid Print */}
      <div className="relative flex items-center justify-center pt-4 pb-2">
        <div className="relative w-full max-w-[292px]">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={current.id}
              custom={direction}
              initial={{
                opacity: 0,
                x: direction >= 0 ? 85 : -85,
                rotate: direction >= 0 ? tilt + 5 : tilt - 5,
                scale: 0.96,
              }}
              animate={{ opacity: 1, x: 0, rotate: tilt, scale: 1 }}
              exit={{
                opacity: 0,
                x: direction >= 0 ? -85 : 85,
                rotate: direction >= 0 ? tilt - 5 : tilt + 5,
                scale: 0.96,
              }}
              transition={{ type: "spring", stiffness: 250, damping: 24 }}
              drag={count > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={handleDragEnd}
              className="relative cursor-grab rounded-[4px] bg-[#fdfaf5] p-3 pb-4 shadow-[0_18px_36px_rgba(32,12,10,0.24),0_3px_8px_rgba(32,12,10,0.12)] active:cursor-grabbing"
            >
              <div
                className="washi-tape pointer-events-none absolute -top-3.5 left-1/2 z-20 h-6 w-20 -translate-x-1/2 rotate-[-1.5deg] rounded-[1px]"
                aria-hidden="true"
              />

              <div className="relative aspect-square w-full overflow-hidden rounded-[2px] bg-[#2b201b]">
                <img
                  src={current.url}
                  alt={current.caption || "Photo memory"}
                  draggable={false}
                  className="h-full w-full select-none object-cover object-top"
                />
                <span
                  className="pointer-events-none absolute right-2 bottom-2 font-mono text-[9.5px] font-semibold tracking-[0.12em] text-[#f7be76] opacity-90"
                  style={{ textShadow: "0 1px 4px rgba(0,0,0,0.75)" }}
                >
                  DEC &apos;{shortYear}
                </span>
              </div>

              <div className="flex min-h-[50px] items-center justify-center px-2 pt-3 text-center">
                <p
                  className="font-hand text-[24px] leading-[1.12]"
                  style={{ color: theme.ink }}
                >
                  {current.caption || "One of my favorite days"}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Gold-bordered pagination + signature back pill */}
      <div className="flex flex-col items-center gap-3.5 pt-1">
        {count > 1 && (
          <div
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border bg-white/45 px-2"
            style={{ borderColor: `${theme.accentSoft}66` }}
          >
            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Previous photo"
              className="flex h-9 w-9 items-center justify-center rounded-full active:bg-black/5"
              style={{ color: theme.ink }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 px-1">
              {photos.map((photo, i) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-label={`Photo ${i + 1}`}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === index ? 8 : 6,
                    height: i === index ? 8 : 6,
                    backgroundColor: i === index ? theme.accent : theme.inkMuted,
                    opacity: i === index ? 1 : 0.3,
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Next photo"
              className="flex h-9 w-9 items-center justify-center rounded-full active:bg-black/5"
              style={{ color: theme.ink }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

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
  );
}
