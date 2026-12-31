"use client";

import type { ThemePalette } from "@/lib/types";

/**
 * Deep obsidian-velvet backdrop with delicate sweeping rose-gold light arcs
 * and subtle starburst lens flares — ultra-lightweight pure inline SVG.
 */
export function Backdrop({ theme }: { theme: ThemePalette }) {
  const arcColor = theme.accentSoft;

  return (
    <div
      className="velvet-surface fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
      style={{
        background: `radial-gradient(ellipse 68% 48% at 78% 12%, ${theme.bgGlow} 0%, transparent 62%), radial-gradient(ellipse 72% 52% at 22% 92%, ${theme.bgGlow} 0%, transparent 66%), linear-gradient(160deg, ${theme.bgDeep} 0%, ${theme.bg} 48%, ${theme.bgDeep} 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Sweeping luminous rose-gold light arcs */}
      <svg
        viewBox="0 0 430 932"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
      >
        <defs>
          <linearGradient id="arcGradTop" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={arcColor} stopOpacity="0" />
            <stop offset="48%" stopColor={arcColor} stopOpacity="0.45" />
            <stop offset="72%" stopColor="#fff0d8" stopOpacity="0.88" />
            <stop offset="100%" stopColor={arcColor} stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="arcGradBot" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={arcColor} stopOpacity="0" />
            <stop offset="38%" stopColor="#fff0d8" stopOpacity="0.82" />
            <stop offset="70%" stopColor={arcColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={arcColor} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="flareGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff6e6" stopOpacity="0.95" />
            <stop offset="35%" stopColor={arcColor} stopOpacity="0.45" />
            <stop offset="100%" stopColor={arcColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Top sweeping curves */}
        <path
          d="M-40,185 C80,95 270,58 460,26"
          fill="none"
          stroke="url(#arcGradTop)"
          strokeWidth="1.2"
        />
        <path
          d="M120,210 C220,128 315,105 460,92"
          fill="none"
          stroke="url(#arcGradTop)"
          strokeWidth="0.7"
          opacity="0.6"
        />

        {/* Bottom sweeping curves */}
        <path
          d="M-30,785 C105,830 225,868 455,910"
          fill="none"
          stroke="url(#arcGradBot)"
          strokeWidth="1.15"
        />
        <path
          d="M-30,855 C135,840 275,805 450,745"
          fill="none"
          stroke="url(#arcGradBot)"
          strokeWidth="0.65"
          opacity="0.55"
        />

        {/* Top-right starburst lens flare */}
        <g transform="translate(332, 62)">
          <circle r="24" fill="url(#flareGlow)" opacity="0.65" />
          <path
            d="M0,-18 L1.6,-1.6 L18,0 L1.6,1.6 L0,18 L-1.6,1.6 L-18,0 L-1.6,-1.6 Z"
            fill="#fff5e4"
            opacity="0.95"
          />
        </g>

        {/* Bottom-left starburst lens flare */}
        <g transform="translate(92, 834)">
          <circle r="20" fill="url(#flareGlow)" opacity="0.55" />
          <path
            d="M0,-14 L1.3,-1.3 L14,0 L1.3,1.3 L0,14 L-1.3,1.3 L-14,0 L-1.3,-1.3 Z"
            fill="#fff5e4"
            opacity="0.9"
          />
        </g>

        {/* Subtle warm dust motes */}
        <circle cx="58" cy="128" r="1.4" fill="#f7e2c8" opacity="0.45" />
        <circle cx="146" cy="76" r="1" fill="#f7e2c8" opacity="0.35" />
        <circle cx="384" cy="158" r="1.2" fill="#f7e2c8" opacity="0.38" />
        <circle cx="348" cy="780" r="1.3" fill="#f7e2c8" opacity="0.35" />
        <circle cx="54" cy="712" r="1.1" fill="#f7e2c8" opacity="0.3" />
        <circle cx="290" cy="870" r="1" fill="#f7e2c8" opacity="0.4" />
      </svg>

      {/* Soft darkroom vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,0.58) 100%)",
        }}
      />
    </div>
  );
}
