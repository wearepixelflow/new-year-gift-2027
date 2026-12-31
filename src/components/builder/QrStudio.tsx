"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink, Heart, QrCode, ShieldCheck } from "lucide-react";
import { renderQrPng, type QrStyle } from "@/lib/qr";
import { getTheme } from "@/lib/themes";
import type { GiftCardData } from "@/lib/types";

interface QrStudioProps {
  card: GiftCardData;
  editKey?: string;
  onEditAgain?: () => void;
}

export function QrStudio({ card, editKey, onEditAgain }: QrStudioProps) {
  const theme = getTheme(card.theme);
  const [style, setStyle] = useState<QrStyle>("heart");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedGift, setCopiedGift] = useState(false);
  const [copiedEdit, setCopiedEdit] = useState(false);

  const origin =
    typeof window !== "undefined"
      ? process.env.NEXT_PUBLIC_SITE_URL || window.location.origin
      : "";

  const giftUrl = `${origin}/g/${card.id}`;
  const editUrl = editKey ? `${origin}/edit/${card.id}?key=${encodeURIComponent(editKey)}` : "";

  useEffect(() => {
    if (!origin) return;
    let cancelled = false;
    renderQrPng({
      url: giftUrl,
      style,
      darkColor: theme.qrDark,
      lightColor: theme.qrLight,
      accentColor: theme.accent,
      size: 1024,
      label: card.recipientName
        ? `FOR ${card.recipientName.toUpperCase()} · ${card.year}`
        : `OPEN FOR ${card.year}`,
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [giftUrl, style, theme, origin, card.recipientName, card.year]);

  function downloadQr() {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `new-year-${card.year}-${style}-qr-${card.id}.png`;
    a.click();
  }

  async function copy(text: string, type: "gift" | "edit") {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "gift") {
        setCopiedGift(true);
        setTimeout(() => setCopiedGift(false), 1800);
      } else {
        setCopiedEdit(true);
        setTimeout(() => setCopiedEdit(false), 1800);
      }
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div
      className="cotton-paper mx-auto max-w-lg space-y-6 rounded-[24px] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.5)] sm:p-7"
      style={{ backgroundColor: theme.paper, color: theme.ink }}
    >
      <div className="text-center">
        <p className="font-sans text-[12px] font-semibold" style={{ color: theme.accent }}>
          Your card is ready
        </p>
        <h2 className="mt-1 font-serif text-[32px] leading-tight font-semibold">
          Share the surprise
        </h2>
        <p className="mt-1.5 font-sans text-[13.5px]" style={{ color: theme.inkMuted }}>
          They only see the finished card — zero edit buttons anywhere.
        </p>
      </div>

      {/* Heart / Classic Segmented Switch */}
      <div
        className="mx-auto grid max-w-[260px] grid-cols-2 gap-1 rounded-full p-1"
        style={{ backgroundColor: theme.paperAlt }}
      >
        <button
          type="button"
          onClick={() => setStyle("heart")}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full font-sans text-[13px] font-semibold transition-all"
          style={{
            backgroundColor: style === "heart" ? "#ffffff" : "transparent",
            color: theme.ink,
            boxShadow: style === "heart" ? "0 2px 6px rgba(0,0,0,0.08)" : undefined,
          }}
        >
          <Heart className="h-3.5 w-3.5 fill-current" style={{ color: theme.accent }} />
          Heart QR
        </button>
        <button
          type="button"
          onClick={() => setStyle("classic")}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full font-sans text-[13px] font-semibold transition-all"
          style={{
            backgroundColor: style === "classic" ? "#ffffff" : "transparent",
            color: theme.ink,
            boxShadow: style === "classic" ? "0 2px 6px rgba(0,0,0,0.08)" : undefined,
          }}
        >
          <QrCode className="h-3.5 w-3.5" />
          Classic
        </button>
      </div>

      {/* QR Preview */}
      <div className="mx-auto flex w-full max-w-[280px] flex-col items-center">
        <div
          className="aspect-square w-full overflow-hidden rounded-[20px] border p-2 shadow-[0_14px_30px_rgba(32,16,10,0.16)]"
          style={{ borderColor: `${theme.ink}18`, backgroundColor: theme.qrLight }}
        >
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`${style} QR code`}
              className="h-full w-full rounded-[14px] object-contain"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-sans text-[13px] opacity-55">
              Making your QR...
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={downloadQr}
          disabled={!qrDataUrl}
          className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 font-sans text-[14px] font-semibold shadow-md transition-transform active:scale-[0.98] disabled:opacity-50"
          style={{ backgroundColor: theme.tileBg, color: theme.paper }}
        >
          <Download className="h-4 w-4" />
          Download QR image
        </button>
        <p className="mt-2 font-sans text-[11.5px]" style={{ color: theme.inkMuted }}>
          Test-scan it once before sending or printing
        </p>
      </div>

      {/* Recipient Link */}
      <div
        className="space-y-2 rounded-[16px] border p-3.5"
        style={{ borderColor: `${theme.ink}18`, backgroundColor: "#ffffffaa" }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-sans text-[12px] font-semibold">
            Send this link to them
          </span>
          <a
            href={`/g/${card.id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-sans text-[12px] font-medium underline underline-offset-2"
            style={{ color: theme.accent }}
          >
            Open card
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <div className="flex items-center gap-2">
          <input
            readOnly
            value={giftUrl}
            className="w-full min-w-0 rounded-[10px] border bg-white px-3 py-2 font-mono text-[12px]"
            style={{ borderColor: `${theme.ink}18`, color: theme.ink }}
          />
          <button
            type="button"
            onClick={() => copy(giftUrl, "gift")}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-[10px] px-3.5 font-sans text-[12.5px] font-semibold"
            style={{ backgroundColor: theme.paperAlt, color: theme.ink }}
          >
            {copiedGift ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedGift ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Private Edit Link */}
      {editUrl && (
        <div className="space-y-2 rounded-[16px] border border-amber-700/25 bg-amber-50/90 p-3.5">
          <div className="flex items-center gap-1.5 text-amber-900">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-sans text-[12px] font-semibold">
              Save this secret link (just for you)
            </span>
          </div>
          <p className="font-sans text-[12px] leading-relaxed text-amber-900/80">
            Use it anytime to fix typos without changing the QR, and to see their Bucket List ticks &amp; reply.
          </p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={editUrl}
              className="w-full min-w-0 rounded-[10px] border border-amber-800/20 bg-white px-3 py-2 font-mono text-[12px] text-amber-950"
            />
            <button
              type="button"
              onClick={() => copy(editUrl, "edit")}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-[10px] bg-amber-200/80 px-3.5 font-sans text-[12.5px] font-semibold text-amber-950"
            >
              {copiedEdit ? <Check className="h-3.5 w-3.5 text-emerald-800" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedEdit ? "Saved" : "Copy"}
            </button>
          </div>
        </div>
      )}

      {onEditAgain && (
        <button
          type="button"
          onClick={onEditAgain}
          className="mx-auto block font-sans text-[13px] font-medium underline underline-offset-4"
          style={{ color: theme.inkMuted }}
        >
          Back to editing
        </button>
      )}
    </div>
  );
}
