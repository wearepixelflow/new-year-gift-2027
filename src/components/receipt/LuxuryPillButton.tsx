"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { ThemePalette } from "@/lib/types";

interface LuxuryPillButtonProps {
  theme: ThemePalette;
  onClick?: () => void;
  icon?: ReactNode;
  trailing?: ReactNode;
  children: ReactNode;
  fullWidth?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
}

/**
 * Signature deep glossy oxblood jewel pill button with antique gold rim border,
 * hairline icon separator, and soft inner specular gloss — directly inspired by reference cards.
 */
export function LuxuryPillButton({
  theme,
  onClick,
  icon,
  trailing,
  children,
  fullWidth = false,
  type = "button",
  disabled = false,
}: LuxuryPillButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={{ y: -1, scale: 1.015 }}
      whileTap={{ scale: 0.97 }}
      className={`group relative inline-flex min-h-[50px] items-center justify-center rounded-full p-[1.5px] shadow-[0_12px_24px_rgba(32,6,10,0.34),0_2px_6px_rgba(32,6,10,0.2)] transition-shadow hover:shadow-[0_14px_28px_rgba(32,6,10,0.42)] focus:outline-none disabled:opacity-50 ${
        fullWidth ? "w-full max-w-[290px]" : "px-0"
      }`}
      style={{
        background: `linear-gradient(135deg, ${theme.accentSoft}ee 0%, #fff0d6 45%, ${theme.accentSoft}aa 100%)`,
      }}
    >
      <span
        className={`relative flex min-h-[47px] w-full items-center justify-center gap-3 overflow-hidden rounded-full px-6 font-serif text-[17.5px] font-medium tracking-[0.01em] ${
          fullWidth ? "" : ""
        }`}
        style={{
          background: `linear-gradient(180deg, ${theme.accent} 0%, ${theme.tileBg} 48%, ${theme.tileShadow} 100%)`,
          color: theme.paper,
          boxShadow: "inset 0 1px 0 rgba(255,235,212,0.32), inset 0 -2px 6px rgba(0,0,0,0.45)",
        }}
      >
        {/* Subtle top gloss sweep */}
        <span
          className="pointer-events-none absolute inset-x-4 top-[1px] h-[42%] rounded-full opacity-22"
          style={{
            background: "linear-gradient(180deg, #ffffff 0%, transparent 100%)",
          }}
          aria-hidden="true"
        />

        {icon && (
          <span className="relative z-10 flex items-center gap-3">
            <span className="flex items-center justify-center opacity-92">{icon}</span>
            <span className="h-4 w-px bg-white/30" aria-hidden="true" />
          </span>
        )}

        <span className="relative z-10 whitespace-nowrap">{children}</span>

        {trailing && (
          <span className="relative z-10 -ml-1 flex items-center opacity-85 transition-transform group-hover:translate-x-0.5">
            {trailing}
          </span>
        )}
      </span>
    </motion.button>
  );
}
