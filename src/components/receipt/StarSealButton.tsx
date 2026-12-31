"use client";

import { motion } from "framer-motion";
import type { ThemePalette } from "@/lib/types";

interface StarSealButtonProps {
  theme: ThemePalette;
  onClick: () => void;
  label?: string;
  pulse?: boolean;
  size?: "md" | "sm";
}

/**
 * Signature concentric glossy ruby-wine wax medallion with soft ivory halo
 * and gleaming four-point champagne-gold star — matches reference card 1.
 */
export function StarSealButton({
  theme,
  onClick,
  label = "Tap to open",
  pulse = false,
  size = "md",
}: StarSealButtonProps) {
  const dim = size === "sm" ? 58 : 78;

  const waxDeep =
    theme.id === "midnight-gold"
      ? "#0d1629"
      : theme.id === "matcha-linen"
      ? "#15261a"
      : "#3c080d";
  const waxMid = theme.accent;
  const waxGlow =
    theme.id === "midnight-gold"
      ? "#4c669b"
      : theme.id === "matcha-linen"
      ? "#578260"
      : "#a82d37";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      whileHover={{ scale: 1.06, y: -1 }}
      whileTap={{ scale: 0.92, y: 1 }}
      transition={{ type: "spring", stiffness: 360, damping: 22 }}
      className="group relative mx-auto flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a56c]"
      style={{
        width: dim + 18,
        height: dim + 18,
        background: "radial-gradient(circle, rgba(255,255,255,0.6) 0%, rgba(160,120,100,0.12) 64%, transparent 72%)",
      }}
    >
      {pulse && (
        <motion.span
          className="pointer-events-none absolute inset-1.5 rounded-full"
          style={{
            boxShadow: `0 0 0 1.5px ${theme.accentSoft}`,
          }}
          initial={{ scale: 0.94, opacity: 0.65 }}
          animate={{ scale: 1.32, opacity: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      <svg
        viewBox="0 0 120 120"
        width={dim}
        height={dim}
        className="overflow-visible drop-shadow-[0_10px_18px_rgba(38,6,10,0.44)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`medOuter-${theme.id}-${size}`} cx="32%" cy="24%" r="74%">
            <stop offset="0%" stopColor={waxGlow} />
            <stop offset="52%" stopColor={waxMid} />
            <stop offset="100%" stopColor={waxDeep} />
          </radialGradient>
          <radialGradient id={`medInner-${theme.id}-${size}`} cx="60%" cy="68%" r="65%">
            <stop offset="0%" stopColor={waxMid} />
            <stop offset="68%" stopColor={waxDeep} />
            <stop offset="100%" stopColor="#1b0406" />
          </radialGradient>
          <linearGradient id={`medGold-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff2cf" />
            <stop offset="50%" stopColor="#d8b06c" />
            <stop offset="100%" stopColor="#8d682d" />
          </linearGradient>
        </defs>

        {/* Outer concentric glossy wax ring */}
        <circle cx="60" cy="60" r="52" fill={`url(#medOuter-${theme.id}-${size})`} />

        {/* Subtle carved groove */}
        <circle
          cx="60"
          cy="60"
          r="43"
          fill="none"
          stroke="rgba(255,228,195,0.22)"
          strokeWidth="1"
        />
        <circle
          cx="60"
          cy="60"
          r="39"
          fill={`url(#medInner-${theme.id}-${size})`}
          stroke="rgba(18,3,5,0.55)"
          strokeWidth="1.2"
        />

        {/* Glossy curved top specular highlight */}
        <path
          d="M28,41 A38,38 0 0,1 74,23"
          fill="none"
          stroke="rgba(255,245,235,0.38)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Gleaming champagne-gold 4-point star */}
        <path
          d="M60,31 L65.2,54.8 L89,60 L65.2,65.2 L60,89 L54.8,65.2 L31,60 L54.8,54.8 Z"
          fill={`url(#medGold-${size})`}
          className="origin-center transition-transform duration-500 ease-out group-hover:rotate-[16deg]"
          style={{
            filter: "drop-shadow(0 1px 4px rgba(255,232,186,0.55))",
          }}
        />
      </svg>
    </motion.button>
  );
}
