"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Home, Music, Plane, Play, Sparkles } from "lucide-react";
import type { GiftCardData, ThemePalette } from "@/lib/types";
import { LuxuryPillButton } from "./LuxuryPillButton";
import { FourPointStar } from "./Ornament";

interface WrappedViewProps {
  card: GiftCardData;
  theme: ThemePalette;
  onBack: () => void;
}

const STAT_ICONS = [Calendar, Plane, Music, Home, Sparkles, Sparkles];

export function WrappedView({ card, theme, onBack }: WrappedViewProps) {
  return (
    <div className="space-y-5">
      {/* Editorial eyebrow + two-tone heading (matches reference image 3!) */}
      <div className="space-y-2">
        <div className="flex items-center gap-2.5 pr-6">
          <span
            className="shrink-0 font-sans text-[10px] font-medium uppercase tracking-[0.26em]"
            style={{ color: theme.inkMuted }}
          >
            YOUR {card.recapYear}
          </span>
          <span
            className="h-px flex-1 opacity-30"
            style={{ backgroundColor: theme.accentSoft }}
          />
        </div>

        <div>
          <h2 className="font-serif text-[36px] leading-[1.06] font-semibold tracking-[-0.015em] sm:text-[40px]">
            <span style={{ color: theme.accent }}>{card.recapYear}</span>{" "}
            <span style={{ color: theme.ink }}>Recap</span>
          </h2>
          <p
            className="mt-1 font-serif text-[16px] italic"
            style={{ color: theme.inkMuted }}
          >
            {card.wrappedSubtitle || "Our year in numbers"} ♡
          </p>
        </div>
      </div>

      {/* 2×2 soft rounded ivory stat tiles with circular icon badges */}
      <div className="grid grid-cols-2 gap-2.5">
        {card.wrappedStats.map((stat, i) => {
          const Icon = STAT_ICONS[i % STAT_ICONS.length];
          return (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.32 }}
              className="flex min-h-[104px] flex-col justify-between rounded-[14px] border px-3 py-3"
              style={{
                borderColor: `${theme.accentSoft}55`,
                backgroundColor: "rgba(255,255,255,0.44)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7)",
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: `${theme.accentSoft}38`,
                    color: theme.ink,
                  }}
                >
                  <Icon className="h-3.5 w-3.5 stroke-[1.8]" />
                </span>
                <span
                  className="truncate font-serif text-[13px] italic"
                  style={{ color: theme.inkMuted }}
                >
                  {stat.label}
                </span>
              </div>

              <p
                className="mt-2 break-words text-center font-serif text-[19px] leading-[1.15] font-semibold sm:text-[21px]"
                style={{ color: theme.ink }}
              >
                {stat.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Our 3 songs with frosted translucent play overlay badges */}
      {card.soundtrack.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.36 }}
          className="space-y-3 pt-1"
        >
          <div className="flex items-center gap-2">
            <FourPointStar color={theme.accentSoft} size={11} />
            <span
              className="font-serif text-[15px] font-medium"
              style={{ color: theme.ink }}
            >
              Our {card.soundtrack.length} songs
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {card.soundtrack.slice(0, 3).map((track, idx) => (
              <div key={track.id} className="min-w-0 text-center">
                <div
                  className="relative aspect-square w-full overflow-hidden rounded-[12px] shadow-[0_8px_18px_rgba(32,12,10,0.2)]"
                  style={{ backgroundColor: theme.tileBg }}
                >
                  {track.coverUrl ? (
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center font-serif text-xl"
                      style={{ color: theme.tileText }}
                    >
                      {idx + 1}
                    </div>
                  )}
                  {/* Translucent frosted play badge */}
                  <span
                    className="pointer-events-none absolute bottom-1.5 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full bg-black/38 text-white backdrop-blur-sm"
                    aria-hidden="true"
                  >
                    <Play className="h-3 w-3 translate-x-[0.5px] fill-current" />
                  </span>
                </div>
                <p
                  className="mt-2 line-clamp-1 font-serif text-[12.5px] font-medium"
                  style={{ color: theme.ink }}
                >
                  {track.title}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Signature gold-rimmed luxury back pill */}
      <div className="flex justify-center pt-2">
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
