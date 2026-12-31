"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import type { BucketChoice, BucketItem, GiftCardData, ThemePalette } from "@/lib/types";
import { LuxuryPillButton } from "./LuxuryPillButton";

interface BucketListViewProps {
  card: GiftCardData;
  theme: ThemePalette;
  onBack: () => void;
  onBucketItemChange: (itemId: string, choice: BucketChoice) => void;
}

export function BucketListView({
  card,
  theme,
  onBack,
  onBucketItemChange,
}: BucketListViewProps) {
  const [savingId, setSavingId] = useState<string | null>(null);
  const items = card.bucketList;
  const yesCount = items.filter((b) => b.choice === "yes").length;
  const isDemo = card.id === "demo" || card.id === "demo-bestie" || card.id === "preview";

  async function toggleChoice(item: BucketItem, desired: BucketChoice) {
    const nextChoice: BucketChoice =
      item.choice === desired ? "pending" : desired;

    onBucketItemChange(item.id, nextChoice);
    setSavingId(item.id);

    if (!isDemo) {
      try {
        await fetch(`/api/gifts/${encodeURIComponent(card.id)}/bucket`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId: item.id, choice: nextChoice }),
        });
      } catch {
        // Keep optimistic state locally
      }
    }

    setTimeout(() => setSavingId((curr) => (curr === item.id ? null : curr)), 180);
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center gap-2.5 pr-6">
          <span
            className="shrink-0 font-sans text-[10px] font-medium uppercase tracking-[0.26em]"
            style={{ color: theme.inkMuted }}
          >
            {card.year} PLANS
          </span>
          <span
            className="h-px flex-1 opacity-30"
            style={{ backgroundColor: theme.accentSoft }}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-[32px] leading-tight font-semibold tracking-[-0.015em]">
            <span style={{ color: theme.accent }}>Bucket</span>{" "}
            <span style={{ color: theme.ink }}>List</span>
          </h2>

          <motion.span
            key={yesCount}
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 18 }}
            className="shrink-0 rounded-full border bg-white/55 px-3 py-1 font-sans text-[12px] font-semibold tabular-nums"
            style={{
              borderColor: `${theme.accentSoft}88`,
              color: theme.accent,
            }}
          >
            {yesCount} / {items.length} yes
          </motion.span>
        </div>
      </div>

      {/* Soft rounded translucent ivory goal cards */}
      <div className="space-y-2">
        {items.map((item, idx) => {
          const isYes = item.choice === "yes";
          const isLater = item.choice === "later";
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.03 * idx, duration: 0.26 }}
              className="flex items-center justify-between gap-2 rounded-[14px] border px-3 py-2.5"
              style={{
                borderColor: isYes ? `${theme.accent}45` : `${theme.accentSoft}50`,
                backgroundColor: isYes
                  ? "rgba(255,255,255,0.72)"
                  : "rgba(255,255,255,0.42)",
                opacity: isLater ? 0.52 : 1,
                transform: savingId === item.id ? "scale(0.99)" : "scale(1)",
                transition: "opacity 180ms ease, transform 180ms ease, background-color 180ms ease",
              }}
            >
              <button
                type="button"
                onClick={() => toggleChoice(item, "yes")}
                className="flex min-h-[40px] flex-1 items-center gap-3 text-left focus:outline-none"
                aria-pressed={isYes}
                aria-label={`Say yes to: ${item.text}`}
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200"
                  style={{
                    borderColor: isYes ? theme.accent : `${theme.accentSoft}aa`,
                    backgroundColor: isYes ? theme.accent : "transparent",
                    color: theme.paper,
                  }}
                >
                  {isYes && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <span
                  className={`font-serif text-[15.5px] leading-snug ${
                    isLater ? "line-through" : ""
                  }`}
                  style={{ color: theme.ink }}
                >
                  {item.text}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleChoice(item, "later")}
                aria-pressed={isLater}
                className="min-h-[36px] shrink-0 rounded-full px-2.5 font-sans text-[11.5px] font-medium transition-opacity hover:opacity-100"
                style={{
                  color: theme.inkMuted,
                  opacity: isLater ? 1 : 0.65,
                }}
              >
                {isLater ? "Undo" : "Skip"}
              </button>
            </motion.div>
          );
        })}
      </div>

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
