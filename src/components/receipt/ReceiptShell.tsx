"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { ThemePalette } from "@/lib/types";
import { FourPointStar, SilkRibbons } from "./Ornament";

interface ReceiptShellProps {
  theme: ThemePalette;
  /** Shows the sweeping translucent rose-gold silk ribbons (signature opener look) */
  ribbons?: boolean;
  /** Plays the smooth scroll-stopping emergence reveal */
  animateReveal?: boolean;
  /** Shows the fine inset antique-gold frame border inside the card */
  framed?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Signature Velvet Letterpress Card:
 * Warm cotton-rag cardstock, generous rounded corners, inset champagne hairline frame,
 * delicate corner starburst, and optional translucent silk ribbons.
 */
export function ReceiptShell({
  theme,
  ribbons = false,
  animateReveal = false,
  framed = true,
  children,
  className = "",
}: ReceiptShellProps) {
  const inner = (
    <div
      className="cotton-paper relative z-10 w-full overflow-hidden rounded-[24px] px-5 py-7 shadow-[0_28px_62px_rgba(0,0,0,0.62),0_4px_14px_rgba(0,0,0,0.34)] sm:px-7 sm:py-8"
      style={{
        background: `linear-gradient(168deg, #faf4ec 0%, ${theme.paper} 54%, ${theme.paperAlt} 100%)`,
        color: theme.ink,
        boxShadow:
          "0 28px 62px rgba(0,0,0,0.62), inset 0 1px 0 rgba(255,255,255,0.88), inset 0 -1px 0 rgba(120,86,60,0.16)",
      }}
    >
      {/* Fine inset antique-gold hairline frame */}
      {framed && (
        <div
          className="pointer-events-none absolute inset-[9px] rounded-[17px] border"
          style={{ borderColor: `${theme.accentSoft}66` }}
          aria-hidden="true"
        />
      )}

      {/* Subtle corner 4-point star accent */}
      {framed && (
        <div
          className="pointer-events-none absolute top-[20px] right-[20px] opacity-80"
          aria-hidden="true"
        >
          <FourPointStar color={theme.accentSoft} size={13} />
        </div>
      )}

      {/* Translucent sweeping silk ribbons on opener */}
      {ribbons && <SilkRibbons theme={theme} />}

      <div className="relative z-10">{children}</div>
    </div>
  );

  if (!animateReveal) {
    return (
      <div className={`relative mx-auto w-full max-w-[404px] ${className}`}>
        {inner}
      </div>
    );
  }

  return (
    <div className={`relative mx-auto w-full max-w-[404px] ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: 0.85,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {inner}
      </motion.div>
    </div>
  );
}
