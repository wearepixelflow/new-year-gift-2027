"use client";

import type { ThemePalette } from "@/lib/types";

export function FourPointStar({
  color,
  size = 10,
  className = "",
}: {
  color: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z" />
    </svg>
  );
}

export function HairlineStarDivider({
  theme,
  className = "",
}: {
  theme: ThemePalette;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto flex w-full max-w-[230px] items-center justify-center gap-2.5 ${className}`}
      aria-hidden="true"
    >
      <span
        className="h-px flex-1 opacity-30"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${theme.accentSoft} 100%)`,
        }}
      />
      <FourPointStar color={theme.accentSoft} size={10} />
      <span
        className="h-px flex-1 opacity-30"
        style={{
          background: `linear-gradient(90deg, ${theme.accentSoft} 0%, transparent 100%)`,
        }}
      />
    </div>
  );
}

export function LabelWithLines({
  text,
  theme,
  withStar = true,
}: {
  text: string;
  theme: ThemePalette;
  withStar?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex w-full max-w-[260px] items-center justify-center gap-3">
        <span
          className="h-px flex-1 opacity-35"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${theme.accentSoft} 100%)`,
          }}
        />
        <span
          className="shrink-0 font-sans text-[10.5px] font-medium uppercase tracking-[0.26em]"
          style={{ color: theme.inkMuted }}
        >
          {text}
        </span>
        <span
          className="h-px flex-1 opacity-35"
          style={{
            background: `linear-gradient(90deg, ${theme.accentSoft} 0%, transparent 100%)`,
          }}
        />
      </div>
      {withStar && <FourPointStar color={theme.accentSoft} size={9} />}
    </div>
  );
}

/** Delicate calligraphic flourish beneath the recipient's name */
export function NameFlourish({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 180 28"
      className="mx-auto -mt-1.5 h-6 w-36 overflow-visible opacity-85"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M36,12 C12,18 18,4 42,8 C72,13 96,24 148,14"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Delicate thin outline heart accent */
export function OutlineHeart({ color, size = 15 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mx-auto"
      aria-hidden="true"
    >
      <path d="M12 20.5s-7.2-4.6-9.1-9C1.5 8.1 3.5 4.8 6.9 4.8c2 0 3.6 1.1 5.1 2.9 1.5-1.8 3.1-2.9 5.1-2.9 3.4 0 5.4 3.3 4 6.7-1.9 4.4-9.1 9-9.1 9z" />
    </svg>
  );
}

/**
 * Translucent sweeping silk rose-gold ribbons draping softly across opener card corners.
 * Pure lightweight SVG gradients — looks genuinely photorealistic with <2 KB payload!
 */
export function SilkRibbons({ theme }: { theme: ThemePalette }) {
  const isMidnight = theme.id === "midnight-gold";
  const isForest = theme.id === "matcha-linen";
  const ribLight = isMidnight ? "#f6e7c4" : isForest ? "#f2ebdd" : "#f2dcd0";
  const ribMid = isMidnight ? "#c9a86c" : isForest ? "#b8ad88" : "#c89f8d";
  const ribDeep = isMidnight ? "#7e6130" : isForest ? "#6d664c" : "#805348";

  return (
    <>
      {/* Top-left draping translucent silk ribbon */}
      <svg
        viewBox="0 0 220 180"
        className="pointer-events-none absolute -top-3 -left-3 z-20 h-[135px] w-[165px] overflow-visible opacity-90 sm:h-[155px] sm:w-[190px]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`ribTop-${theme.id}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={ribDeep} stopOpacity="0.62" />
            <stop offset="36%" stopColor={ribMid} stopOpacity="0.52" />
            <stop offset="62%" stopColor={ribLight} stopOpacity="0.72" />
            <stop offset="100%" stopColor={ribMid} stopOpacity="0.24" />
          </linearGradient>
          <linearGradient id={`ribEdge-${theme.id}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={ribDeep} stopOpacity="0.75" />
            <stop offset="55%" stopColor="#fff5e6" stopOpacity="0.92" />
            <stop offset="100%" stopColor={ribMid} stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path
          d="M-12,118 C18,128 48,108 66,68 C84,28 118,4 176,-4 C132,16 106,42 86,84 C68,122 30,144 -12,134 Z"
          fill={`url(#ribTop-${theme.id})`}
        />
        <path
          d="M-12,118 C18,128 48,108 66,68 C84,28 118,4 176,-4"
          fill="none"
          stroke={`url(#ribEdge-${theme.id})`}
          strokeWidth="1.25"
        />
        <path
          d="M-12,134 C30,144 68,122 86,84 C106,42 132,16 176,-4"
          fill="none"
          stroke={ribDeep}
          strokeOpacity="0.32"
          strokeWidth="0.9"
        />
        <path
          d="M-6,76 C22,68 48,46 66,18 C82,-4 102,-8 124,-6 C94,4 74,26 56,56 C38,84 14,96 -6,92 Z"
          fill={`url(#ribTop-${theme.id})`}
          opacity="0.65"
        />
      </svg>

      {/* Bottom-right sweeping translucent silk ribbon */}
      <svg
        viewBox="0 0 210 175"
        className="pointer-events-none absolute -right-2 -bottom-2 z-20 h-[135px] w-[160px] overflow-visible opacity-88 sm:h-[152px] sm:w-[180px]"
        aria-hidden="true"
      >
        <path
          d="M220,28 C176,34 142,64 118,106 C96,144 66,168 18,178 C66,174 108,154 134,116 C158,80 184,54 220,46 Z"
          fill={`url(#ribTop-${theme.id})`}
        />
        <path
          d="M220,28 C176,34 142,64 118,106 C96,144 66,168 18,178"
          fill="none"
          stroke={`url(#ribEdge-${theme.id})`}
          strokeWidth="1.2"
        />
        <path
          d="M218,74 C180,82 152,110 130,148 C114,172 90,178 66,180 C102,174 128,158 148,132 C170,104 192,88 218,86 Z"
          fill={`url(#ribTop-${theme.id})`}
          opacity="0.6"
        />
      </svg>
    </>
  );
}
