"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Eye,
  Heart,
  ImagePlus,
  Music,
  Pause,
  Play,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { nanoid } from "nanoid";
import { AMBIENT_TRACK_LIST, ambientEngine } from "@/lib/ambient-audio";
import { BUCKET_PRESETS, createDefaultDraft } from "@/lib/demo-data";
import { compressImageToBlob } from "@/lib/image-compress";
import { detectSongUrlMode } from "@/lib/media";
import { THEME_LIST, getTheme } from "@/lib/themes";
import type { AmbientTrackId, GiftCardData, GiftCardDraft } from "@/lib/types";
import { GiftExperience } from "@/components/receipt/GiftExperience";
import { QrStudio } from "./QrStudio";

interface GiftBuilderProps {
  mode: "create" | "edit";
  initialCard?: GiftCardData;
  editKey?: string;
  accessGateEnabled?: boolean;
}

const STEPS = [
  { id: 0, short: "Theme", title: "Pick a look & names", subtitle: "Takes less than 30 seconds" },
  { id: 1, short: "Recap", title: "2026 Recap", subtitle: "Your favorite memories in 4 quick notes" },
  { id: 2, short: "Photos", title: "Add your photos", subtitle: "Auto-resized so the card loads fast on phones" },
  { id: 3, short: "Goals", title: "2027 Bucket List", subtitle: "They can tap ✓ or Skip — saved automatically" },
  { id: 4, short: "Letter", title: "Song & letter", subtitle: "Pick a gentle melody or paste a song link" },
] as const;

export function GiftBuilder({
  mode,
  initialCard,
  editKey,
  accessGateEnabled = false,
}: GiftBuilderProps) {
  const [draft, setDraft] = useState<GiftCardDraft>(() => {
    if (initialCard) {
      const { id: _id, createdAt: _c, updatedAt: _u, reply: _r, ...rest } =
        initialCard;
      return rest;
    }
    return createDefaultDraft();
  });

  const [step, setStep] = useState(0);
  const [accessCode, setAccessCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [previewPlayingId, setPreviewPlayingId] = useState<AmbientTrackId | null>(null);
  const [published, setPublished] = useState<{
    card: GiftCardData;
    editKey: string;
  } | null>(null);

  const theme = getTheme(draft.theme);
  const currentStep = STEPS[step];
  const progressPct = ((step + 1) / STEPS.length) * 100;

  const previewCard: GiftCardData = useMemo(
    () => ({
      ...draft,
      id: initialCard?.id ?? "preview",
      reply: initialCard?.reply ?? null,
      createdAt: initialCard?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [draft, initialCard]
  );

  const previewStage =
    step === 0
      ? "cover"
      : step === 1
      ? "wrapped"
      : step === 2
      ? "highlights"
      : step === 3
      ? "bucket"
      : "letter";

  function update<K extends keyof GiftCardDraft>(
    key: K,
    value: GiftCardDraft[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function goToStep(next: number) {
    setError(null);
    setStep(Math.max(0, Math.min(STEPS.length - 1, next)));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const uploadFolder = useMemo(
    () => initialCard?.id || `draft-${nanoid(8)}`,
    [initialCard?.id]
  );

  async function uploadCompressedFile(
    file: File,
    maxDim: number,
    quality: number
  ): Promise<string> {
    const blob = await compressImageToBlob(file, maxDim, quality);
    const ext = blob.type === "image/jpeg" ? "jpg" : "webp";
    const fd = new FormData();
    fd.append("file", blob, `upload.${ext}`);
    fd.append("folder", uploadFolder);

    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok || !data?.url) {
      throw new Error(data?.error || "Could not upload image.");
    }
    return data.url as string;
  }

  async function handlePhotoUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const remaining = Math.max(0, 8 - draft.photos.length);
    const selected = Array.from(files).slice(0, remaining);
    if (selected.length === 0) {
      setError("You can add up to 8 photos.");
      return;
    }

    setError(null);
    setUploadingCount((c) => c + selected.length);
    try {
      const uploaded = await Promise.all(
        selected.map(async (file) => ({
          id: nanoid(6),
          url: await uploadCompressedFile(file, 960, 0.78),
          caption: "",
        }))
      );
      setDraft((prev) => ({
        ...prev,
        photos: [...prev.photos, ...uploaded].slice(0, 8),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not read one of the photos."
      );
    } finally {
      setUploadingCount((c) => Math.max(0, c - selected.length));
    }
  }

  async function handleCoverUpload(trackIdx: number, files: FileList | null) {
    if (!files?.[0]) return;
    setError(null);
    setUploadingCount((c) => c + 1);
    try {
      const url = await uploadCompressedFile(files[0], 480, 0.8);
      setDraft((prev) => ({
        ...prev,
        soundtrack: prev.soundtrack.map((t, i) =>
          i === trackIdx ? { ...t, coverUrl: url } : t
        ),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read cover image.");
    } finally {
      setUploadingCount((c) => Math.max(0, c - 1));
    }
  }

  function movePhoto(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= draft.photos.length) return;
    setDraft((prev) => {
      const next = [...prev.photos];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, photos: next };
    });
  }

  function applyBucketPreset(preset: keyof typeof BUCKET_PRESETS) {
    update(
      "bucketList",
      BUCKET_PRESETS[preset].map((text) => ({
        id: nanoid(6),
        text,
        choice: "pending",
      }))
    );
  }

  function toggleAmbientPreview(trackId: AmbientTrackId) {
    if (previewPlayingId === trackId) {
      ambientEngine.stop();
      setPreviewPlayingId(null);
    } else {
      ambientEngine.start(trackId);
      setPreviewPlayingId(trackId);
    }
  }

  function handleSongUrlChange(rawUrl: string) {
    const detected = detectSongUrlMode(rawUrl);
    update("song", {
      ...draft.song,
      url: rawUrl,
      mode:
        detected === "youtube"
          ? "youtube"
          : detected === "spotify"
          ? "spotify"
          : draft.song.mode,
    });
  }

  async function handlePublish() {
    ambientEngine.stop();
    setPreviewPlayingId(null);
    setError(null);

    if (!draft.senderName.trim() || !draft.recipientName.trim()) {
      goToStep(0);
      setError("Add both your name and their name first.");
      return;
    }
    if (draft.photos.length === 0) {
      goToStep(2);
      setError("Add at least 1 photo first.");
      return;
    }
    if (
      (draft.song.mode === "youtube" || draft.song.mode === "spotify") &&
      draft.song.url &&
      detectSongUrlMode(draft.song.url) === "unknown"
    ) {
      goToStep(4);
      setError("Paste a valid YouTube or Spotify song link.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "edit" && initialCard && editKey) {
        const res = await fetch(`/api/gifts/${encodeURIComponent(initialCard.id)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...draft, editKey }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not save changes.");
          return;
        }
        setPublished({ card: data.card, editKey });
      } else {
        const res = await fetch("/api/gifts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...draft, accessCode }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not create your card.");
          return;
        }
        setPublished({ card: data.card, editKey: data.editKey });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Network issue while saving. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (published) {
    return (
      <main
        className="velvet-surface min-h-dvh px-3 py-6 sm:px-6 sm:py-10"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${theme.bgGlow}, transparent 55%), ${theme.bgDeep}`,
        }}
      >
        <div className="mx-auto mb-5 flex max-w-lg items-center justify-between px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-sans text-[13px] font-medium text-[#f5efe3]/80 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
          <span className="font-serif text-[20px] font-semibold text-[#f5efe3]">
            Printed For You
          </span>
        </div>
        <QrStudio
          card={published.card}
          editKey={published.editKey}
          onEditAgain={() => setPublished(null)}
        />
      </main>
    );
  }

  const yesBucketCount =
    initialCard?.bucketList.filter((b) => b.choice === "yes").length ?? 0;

  return (
    <main
      className="velvet-surface min-h-dvh pb-28 text-[#f5efe3] transition-colors duration-500 lg:pb-12"
      style={{
        background: `radial-gradient(circle at 20% 0%, ${theme.bgGlow}, transparent 48%), ${theme.bgDeep}`,
      }}
    >
      {/* Clean Sticky Header + Smooth Progress Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/45 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[38px] items-center gap-1 font-sans text-[13px] font-medium text-[#f5efe3]/80 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>

          <div className="text-center">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#e6cfa8]">
              Step {step + 1} of {STEPS.length}
            </p>
            <p className="font-serif text-[17px] leading-tight font-semibold text-[#f5efe3]">
              {currentStep.short}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMobilePreviewOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 font-sans text-[12.5px] font-semibold text-[#f5efe3] active:scale-95 lg:hidden"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>

          <Link
            href={mode === "edit" && initialCard ? `/g/${initialCard.id}` : "/g/demo"}
            target="_blank"
            className="hidden min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 font-sans text-[12.5px] font-medium hover:bg-white/15 lg:inline-flex"
          >
            <Eye className="h-3.5 w-3.5" />
            {mode === "edit" ? "View live card" : "See demo"}
          </Link>
        </div>

        {/* Thin champagne progress bar */}
        <div className="h-[2.5px] w-full bg-white/10">
          <motion.div
            className="h-full"
            style={{ backgroundColor: theme.accentSoft }}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-3 pt-4 sm:px-6 lg:grid-cols-[1fr_430px] lg:pt-7">
        {/* LEFT: Premium Mobile-First Editor */}
        <section className="space-y-4">
          {/* Sender Updates Card (Edit Mode) */}
          {mode === "edit" && initialCard && (initialCard.reply || yesBucketCount > 0) && (
            <div className="space-y-2 rounded-[18px] border border-emerald-300/25 bg-emerald-950/35 p-4">
              <p className="inline-flex items-center gap-1.5 font-sans text-[12px] font-semibold text-emerald-200">
                <Heart className="h-3.5 w-3.5 fill-current" />
                Updates from {initialCard.recipientName || "them"}
              </p>
              {yesBucketCount > 0 && (
                <p className="font-sans text-[13.5px] text-[#f5efe3]/90">
                  Said yes to <strong>{yesBucketCount}</strong> of{" "}
                  {initialCard.bucketList.length} bucket list items!
                </p>
              )}
              {initialCard.reply && (
                <div className="rounded-[12px] bg-black/25 px-3.5 py-2.5">
                  <p className="font-sans text-[11px] font-medium text-emerald-200/80">
                    Reply note
                  </p>
                  <p className="mt-0.5 font-sans text-[14px] text-[#f5efe3]">
                    &ldquo;{initialCard.reply.message}&rdquo;
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Compact 5-step segment bar (fits all 5 on 360px cleanly!) */}
          <div className="grid grid-cols-5 gap-1.5 rounded-[16px] border border-white/10 bg-black/28 p-1.5">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToStep(s.id)}
                  className={`flex min-h-[42px] flex-col items-center justify-center rounded-[11px] px-1 text-center font-sans text-[11px] font-semibold transition-all ${
                    active
                      ? "bg-[#f5efe3] text-[#3b171b] shadow-sm"
                      : done
                      ? "bg-white/10 text-[#f5efe3]"
                      : "text-[#f5efe3]/55 hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-0.5">
                    {done && <Check className="h-3 w-3 stroke-[3]" />}
                    {s.short}
                  </span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="rounded-[14px] border border-red-300/40 bg-red-950/60 px-4 py-3 font-sans text-[13.5px] text-red-100">
              {error}
            </div>
          )}

          {/* Warm tactile cream-on-velvet editor surface */}
          <div
            className="cotton-paper rounded-[22px] p-5 shadow-[0_20px_48px_rgba(0,0,0,0.4)] sm:p-7"
            style={{ backgroundColor: theme.paper, color: theme.ink }}
          >
            <div className="mb-5">
              <h2 className="font-serif text-[26px] leading-tight font-semibold sm:text-[30px]">
                {currentStep.title}
              </h2>
              <p
                className="mt-1 font-sans text-[13.5px]"
                style={{ color: theme.inkMuted }}
              >
                {currentStep.subtitle}
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                {/* STEP 0: Theme & Names */}
                {step === 0 && (
                  <>
                    <div className="space-y-2">
                      <span className={labelCls} style={{ color: theme.inkMuted }}>
                        Choose a color theme
                      </span>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {THEME_LIST.map((t) => {
                          const selected = draft.theme === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => update("theme", t.id)}
                              className="relative flex items-center gap-3 rounded-[14px] border-2 p-3 text-left transition-all active:scale-[0.98] sm:flex-col sm:items-start"
                              style={{
                                borderColor: selected ? theme.accent : `${theme.ink}1c`,
                                backgroundColor: selected ? "#ffffff" : `${theme.paperAlt}75`,
                              }}
                            >
                              <div
                                className="flex h-11 w-14 shrink-0 items-center justify-center rounded-[9px] shadow-inner"
                                style={{ backgroundColor: t.bg }}
                              >
                                <span
                                  className="h-5 w-7 rounded-[3px] shadow-sm"
                                  style={{ backgroundColor: t.paper }}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-sans text-[14px] font-semibold">
                                  {t.name}
                                </p>
                                <p
                                  className="line-clamp-1 font-sans text-[11.5px]"
                                  style={{ color: theme.inkMuted }}
                                >
                                  {t.tagline}
                                </p>
                              </div>
                              {selected && (
                                <span
                                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full sm:absolute sm:top-2.5 sm:right-2.5"
                                  style={{ backgroundColor: theme.accent, color: theme.paper }}
                                >
                                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Your name" color={theme.inkMuted}>
                        <input
                          value={draft.senderName}
                          onChange={(e) => update("senderName", e.target.value)}
                          placeholder="e.g. Aarav"
                          className={inputCls}
                          style={inputStyle(theme)}
                        />
                      </Field>
                      <Field label="Their name" color={theme.inkMuted}>
                        <input
                          value={draft.recipientName}
                          onChange={(e) => update("recipientName", e.target.value)}
                          placeholder="e.g. Maya"
                          className={inputCls}
                          style={inputStyle(theme)}
                        />
                      </Field>
                    </div>

                    <Field label="Opening headline" color={theme.inkMuted}>
                      <input
                        value={draft.introHeading}
                        onChange={(e) => update("introHeading", e.target.value)}
                        placeholder="Happy New Year, Maya"
                        className={inputCls}
                        style={inputStyle(theme)}
                      />
                    </Field>

                    <Field label="Short intro message" color={theme.inkMuted}>
                      <textarea
                        rows={4}
                        value={draft.introBody}
                        onChange={(e) => update("introBody", e.target.value)}
                        className={`${inputCls} resize-none leading-relaxed`}
                        style={inputStyle(theme)}
                      />
                    </Field>
                  </>
                )}

                {/* STEP 1: 2026 Recap */}
                {step === 1 && (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {draft.wrappedStats.map((stat, idx) => (
                        <div
                          key={stat.id}
                          className="space-y-2 rounded-[14px] border p-3.5"
                          style={{
                            borderColor: `${theme.ink}18`,
                            backgroundColor: "#ffffffaa",
                          }}
                        >
                          <input
                            value={stat.label}
                            onChange={(e) => {
                              const next = [...draft.wrappedStats];
                              next[idx] = { ...stat, label: e.target.value };
                              update("wrappedStats", next);
                            }}
                            placeholder="Label (e.g. Together)"
                            className="w-full bg-transparent font-sans text-[12px] font-semibold focus:outline-none"
                            style={{ color: theme.inkMuted }}
                          />
                          <input
                            value={stat.value}
                            onChange={(e) => {
                              const next = [...draft.wrappedStats];
                              next[idx] = { ...stat, value: e.target.value };
                              update("wrappedStats", next);
                            }}
                            placeholder="Answer (e.g. 46 months)"
                            className={inputCls}
                            style={inputStyle(theme)}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3 pt-1">
                      <span className={labelCls} style={{ color: theme.inkMuted }}>
                        Top 3 songs of {draft.recapYear}
                      </span>

                      <div className="space-y-2.5">
                        {draft.soundtrack.map((track, idx) => (
                          <div
                            key={track.id}
                            className="flex items-center gap-3 rounded-[14px] border p-2.5"
                            style={{
                              borderColor: `${theme.ink}18`,
                              backgroundColor: "#ffffffaa",
                            }}
                          >
                            <label className="relative flex h-[68px] w-[68px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[10px] border border-dashed"
                              style={{ borderColor: `${theme.ink}35`, backgroundColor: theme.paperAlt }}
                            >
                              {track.coverUrl ? (
                                <img
                                  src={track.coverUrl}
                                  alt={track.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <ImagePlus className="h-5 w-5 opacity-55" />
                              )}
                              <span className="absolute inset-x-0 bottom-0 bg-black/60 py-0.5 text-center font-sans text-[9px] font-medium text-white">
                                Cover
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleCoverUpload(idx, e.target.files)}
                              />
                            </label>
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <input
                                value={track.title}
                                onChange={(e) => {
                                  const next = [...draft.soundtrack];
                                  next[idx] = { ...track, title: e.target.value };
                                  update("soundtrack", next);
                                }}
                                placeholder={`Song ${idx + 1} title`}
                                className={inputCls}
                                style={inputStyle(theme)}
                              />
                              <input
                                value={track.artist}
                                onChange={(e) => {
                                  const next = [...draft.soundtrack];
                                  next[idx] = { ...track, artist: e.target.value };
                                  update("soundtrack", next);
                                }}
                                placeholder="Artist or mood"
                                className="w-full rounded-[10px] border bg-white/80 px-3 py-1.5 font-sans text-[13.5px] focus:outline-none"
                                style={{ borderColor: `${theme.ink}18`, color: theme.inkMuted }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 2: Photos */}
                {step === 2 && (
                  <>
                    <label
                      className="flex min-h-[76px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[16px] border-2 border-dashed px-4 py-4 text-center transition-colors active:scale-[0.99]"
                      style={{
                        borderColor: `${theme.accent}66`,
                        backgroundColor: "#ffffffaa",
                        color: theme.accent,
                      }}
                    >
                      <ImagePlus className="h-6 w-6" />
                      <span className="font-sans text-[14px] font-semibold">
                        {uploadingCount > 0
                          ? "Adding your photos..."
                          : `Add photos (${draft.photos.length}/8)`}
                      </span>
                      <span
                        className="font-sans text-[11.5px]"
                        style={{ color: theme.inkMuted }}
                      >
                        Tap to pick from your phone gallery
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          handlePhotoUpload(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    <div className="space-y-3">
                      {draft.photos.map((photo, idx) => (
                        <div
                          key={photo.id}
                          className="space-y-2.5 rounded-[16px] border p-3"
                          style={{
                            borderColor: `${theme.ink}1a`,
                            backgroundColor: "#ffffffcc",
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={photo.url}
                              alt={`Photo ${idx + 1}`}
                              className="h-20 w-20 shrink-0 rounded-[10px] object-cover"
                            />
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <span
                                className="font-sans text-[11.5px] font-semibold"
                                style={{ color: theme.inkMuted }}
                              >
                                Photo {idx + 1}
                              </span>
                              <input
                                value={photo.caption}
                                onChange={(e) => {
                                  const next = [...draft.photos];
                                  next[idx] = { ...photo, caption: e.target.value };
                                  update("photos", next);
                                }}
                                placeholder="Short caption..."
                                className={inputCls}
                                style={inputStyle(theme)}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => movePhoto(idx, -1)}
                              disabled={idx === 0}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 font-sans text-[12px] font-medium disabled:opacity-30"
                              style={{ backgroundColor: theme.paperAlt, color: theme.ink }}
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                              Up
                            </button>
                            <button
                              type="button"
                              onClick={() => movePhoto(idx, 1)}
                              disabled={idx === draft.photos.length - 1}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 font-sans text-[12px] font-medium disabled:opacity-30"
                              style={{ backgroundColor: theme.paperAlt, color: theme.ink }}
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                              Down
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                update(
                                  "photos",
                                  draft.photos.filter((p) => p.id !== photo.id)
                                )
                              }
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-red-100 px-3 font-sans text-[12px] font-medium text-red-800"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* STEP 3: Bucket List */}
                {step === 3 && (
                  <>
                    <div className="space-y-2">
                      <span className={labelCls} style={{ color: theme.inkMuted }}>
                        Start from a template
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {(["couples", "besties", "family"] as const).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => applyBucketPreset(preset)}
                            className="min-h-[40px] rounded-full border font-sans text-[12.5px] font-semibold capitalize transition-colors active:scale-95"
                            style={{
                              borderColor: `${theme.ink}25`,
                              backgroundColor: "#ffffffaa",
                              color: theme.ink,
                            }}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {draft.bucketList.map((item, idx) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <input
                            value={item.text}
                            onChange={(e) => {
                              const next = [...draft.bucketList];
                              next[idx] = { ...item, text: e.target.value };
                              update("bucketList", next);
                            }}
                            placeholder={`Goal ${idx + 1}`}
                            className={inputCls}
                            style={inputStyle(theme)}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              update(
                                "bucketList",
                                draft.bucketList.filter((b) => b.id !== item.id)
                              )
                            }
                            aria-label="Remove goal"
                            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[12px] bg-red-100 text-red-800 active:scale-95"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {draft.bucketList.length < 14 && (
                      <button
                        type="button"
                        onClick={() =>
                          update("bucketList", [
                            ...draft.bucketList,
                            { id: nanoid(6), text: "", choice: "pending" },
                          ])
                        }
                        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[14px] border-2 border-dashed font-sans text-[13.5px] font-semibold active:scale-[0.99]"
                        style={{
                          borderColor: `${theme.ink}30`,
                          color: theme.ink,
                        }}
                      >
                        <Plus className="h-4 w-4" />
                        Add another goal
                      </button>
                    )}
                  </>
                )}

                {/* STEP 4: Song & Letter */}
                {step === 4 && (
                  <>
                    <div className="grid grid-cols-3 gap-1.5 rounded-[14px] p-1" style={{ backgroundColor: theme.paperAlt }}>
                      {(
                        [
                          { id: "ambient", label: "Built-in" },
                          { id: "youtube", label: "YouTube" },
                          { id: "spotify", label: "Spotify" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => update("song", { ...draft.song, mode: m.id })}
                          className="min-h-[40px] rounded-[10px] font-sans text-[13px] font-semibold transition-all"
                          style={{
                            backgroundColor:
                              draft.song.mode === m.id ? "#ffffff" : "transparent",
                            color: theme.ink,
                            boxShadow:
                              draft.song.mode === m.id
                                ? "0 2px 6px rgba(0,0,0,0.08)"
                                : undefined,
                          }}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    {draft.song.mode === "ambient" ? (
                      <div className="space-y-2">
                        {AMBIENT_TRACK_LIST.map((track) => {
                          const active = draft.song.ambientTrack === track.id;
                          const playing = previewPlayingId === track.id;
                          return (
                            <div
                              key={track.id}
                              onClick={() =>
                                update("song", {
                                  ...draft.song,
                                  ambientTrack: track.id,
                                  title: track.name,
                                  artist: track.subtitle,
                                })
                              }
                              className="flex cursor-pointer items-center justify-between gap-3 rounded-[14px] border-2 px-3.5 py-3 transition-all"
                              style={{
                                borderColor: active ? theme.accent : `${theme.ink}18`,
                                backgroundColor: active ? "#ffffff" : "#ffffff88",
                              }}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <Music className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
                                <div className="min-w-0">
                                  <p className="font-sans text-[14.5px] font-semibold">
                                    {track.name}
                                  </p>
                                  <p
                                    className="truncate font-sans text-[12px]"
                                    style={{ color: theme.inkMuted }}
                                  >
                                    {track.subtitle}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleAmbientPreview(track.id);
                                }}
                                aria-label={playing ? "Pause preview" : "Play preview"}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                style={{ backgroundColor: theme.accent, color: theme.paper }}
                              >
                                {playing ? (
                                  <Pause className="h-4 w-4 fill-current" />
                                ) : (
                                  <Play className="h-4 w-4 translate-x-[0.5px] fill-current" />
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <Field
                        label={
                          draft.song.mode === "youtube"
                            ? "YouTube link"
                            : "Spotify track link"
                        }
                        color={theme.inkMuted}
                      >
                        <input
                          value={draft.song.url || ""}
                          onChange={(e) => handleSongUrlChange(e.target.value)}
                          placeholder={
                            draft.song.mode === "youtube"
                              ? "https://youtu.be/..."
                              : "https://open.spotify.com/track/..."
                          }
                          className={inputCls}
                          style={inputStyle(theme)}
                        />
                      </Field>
                    )}

                    <Field label="Song title shown on card" color={theme.inkMuted}>
                      <input
                        value={draft.song.title}
                        onChange={(e) =>
                          update("song", { ...draft.song, title: e.target.value })
                        }
                        placeholder="Our Song"
                        className={inputCls}
                        style={inputStyle(theme)}
                      />
                    </Field>

                    <Field label="Your letter" color={theme.inkMuted}>
                      <textarea
                        rows={7}
                        value={draft.letterBody}
                        onChange={(e) => update("letterBody", e.target.value)}
                        placeholder="Write what they mean to you..."
                        className={`${inputCls} leading-relaxed`}
                        style={inputStyle(theme)}
                      />
                    </Field>

                    <Field label="Sign-off" color={theme.inkMuted}>
                      <input
                        value={draft.letterSignoff}
                        onChange={(e) => update("letterSignoff", e.target.value)}
                        placeholder="Love, Aarav"
                        className={inputCls}
                        style={inputStyle(theme)}
                      />
                    </Field>

                    {/* Clean mobile toggle switches */}
                    <div className="space-y-2.5 pt-1">
                      <ToggleRow
                        label="Play soft music when opened"
                        checked={draft.ambientEnabledByDefault}
                        onChange={(v) => update("ambientEnabledByDefault", v)}
                        theme={theme}
                      />
                      <ToggleRow
                        label="Let them reply with a note"
                        checked={draft.allowRecipientReply}
                        onChange={(v) => update("allowRecipientReply", v)}
                        theme={theme}
                      />
                    </div>

                    {mode === "create" && accessGateEnabled && (
                      <div
                        className="rounded-[14px] border p-3.5"
                        style={{
                          borderColor: `${theme.accent}45`,
                          backgroundColor: "#ffffffaa",
                        }}
                      >
                        <Field label="Order access code" color={theme.inkMuted}>
                          <input
                            value={accessCode}
                            onChange={(e) =>
                              setAccessCode(e.target.value.toUpperCase())
                            }
                            placeholder="NY2027-XXXX"
                            className={`${inputCls} uppercase tracking-wider`}
                            style={inputStyle(theme)}
                          />
                        </Field>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Desktop inline nav buttons */}
            <div
              className="mt-7 hidden items-center justify-between border-t pt-5 lg:flex"
              style={{ borderColor: `${theme.ink}16` }}
            >
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                disabled={step === 0}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border px-5 font-sans text-[13.5px] font-semibold disabled:opacity-30"
                style={{ borderColor: `${theme.ink}30`, color: theme.ink }}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(step + 1)}
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full px-6 font-sans text-[14px] font-semibold shadow-md transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: theme.tileBg, color: theme.paper }}
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={submitting || uploadingCount > 0}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 font-sans text-[14px] font-semibold shadow-md transition-transform hover:scale-[1.02] disabled:opacity-50"
                  style={{ backgroundColor: theme.accent, color: theme.paper }}
                >
                  <Sparkles className="h-4 w-4" />
                  {submitting
                    ? "Saving..."
                    : mode === "edit"
                    ? "Save changes"
                    : "Create card & QR"}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT: Sticky Live Interactive Phone Preview (Desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-2.5">
            <p className="text-center font-sans text-[12px] font-medium text-[#e6cfa8]/75">
              Live preview — exactly what they see
            </p>
            <div
              className="nice-scroll max-h-[calc(100dvh-140px)] overflow-y-auto rounded-[32px] border border-white/15 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
              style={{
                background: `radial-gradient(circle at 50% 20%, ${theme.bgGlow}, ${theme.bgDeep})`,
              }}
            >
              <GiftExperience
                key={`${draft.theme}-${previewStage}`}
                initialCard={previewCard}
                embedded
                startAt={previewStage}
              />
            </div>
          </div>
        </aside>
      </div>

      {/* STICKY MOBILE BOTTOM ACTION BAR (thumb-friendly!) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-black/70 px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <button
            type="button"
            onClick={() => goToStep(step - 1)}
            disabled={step === 0}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1 rounded-full border border-white/20 bg-white/8 px-4 font-sans text-[13.5px] font-semibold text-[#f5efe3] disabled:opacity-30"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => goToStep(step + 1)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#f5efe3] px-5 font-sans text-[14.5px] font-semibold text-[#3b171b] shadow-lg active:scale-[0.98]"
            >
              Next: {STEPS[step + 1].short}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              disabled={submitting || uploadingCount > 0}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#f5efe3] px-5 font-sans text-[14.5px] font-semibold text-[#3b171b] shadow-lg active:scale-[0.98] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {submitting
                ? "Saving..."
                : mode === "edit"
                ? "Save changes"
                : "Create card & QR"}
            </button>
          )}
        </div>
      </div>

      {/* Full-Screen Mobile Preview Modal */}
      <AnimatePresence>
        {mobilePreviewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-black/85 backdrop-blur-md lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-white/12 px-4 py-3">
              <span className="font-sans text-[13.5px] font-semibold text-[#f5efe3]">
                Live preview
              </span>
              <button
                type="button"
                onClick={() => setMobilePreviewOpen(false)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-white/15 px-3.5 font-sans text-[12.5px] font-semibold text-white"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
            <div
              className="flex-1 overflow-y-auto"
              style={{
                background: `radial-gradient(circle at 50% 20%, ${theme.bgGlow}, ${theme.bgDeep})`,
              }}
            >
              <GiftExperience
                key={`m-${draft.theme}-${previewStage}`}
                initialCard={previewCard}
                embedded
                startAt={previewStage}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

const labelCls = "block font-sans text-[12.5px] font-semibold";
const inputCls =
  "w-full rounded-[12px] border bg-white/85 px-3.5 py-2.5 font-sans text-[16px] placeholder:text-black/30 focus:outline-none focus:ring-2";

function inputStyle(theme: { ink: string; accentSoft: string }) {
  return {
    borderColor: `${theme.ink}22`,
    color: theme.ink,
    "--tw-ring-color": `${theme.accentSoft}88`,
  } as React.CSSProperties;
}

function Field({
  label,
  color,
  children,
}: {
  label: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={labelCls} style={{ color }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
  theme,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
  theme: { ink: string; accent: string; paperAlt: string };
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      className="flex min-h-[48px] w-full items-center justify-between rounded-[14px] border px-4 py-2 text-left"
      style={{ borderColor: `${theme.ink}18`, backgroundColor: "#ffffffaa" }}
    >
      <span className="font-sans text-[14px] font-medium" style={{ color: theme.ink }}>
        {label}
      </span>
      <span
        className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
        style={{ backgroundColor: checked ? theme.accent : `${theme.ink}28` }}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}
