import Link from "next/link";
import { ArrowRight, Heart, QrCode, ShieldCheck } from "lucide-react";
import { DEMO_CARDS } from "@/lib/demo-data";
import { THEME_LIST } from "@/lib/themes";
import { GiftExperience } from "@/components/receipt/GiftExperience";
import { PetalDrift } from "@/components/receipt/PetalDrift";

export default function HomePage() {
  return (
    <main className="velvet-surface relative min-h-dvh overflow-x-clip bg-[radial-gradient(ellipse_70%_55%_at_80%_10%,rgba(182,108,72,0.24),transparent_58%),linear-gradient(155deg,#360d12_0%,#1c0609_60%,#2c0a0e_100%)] text-[#f5efe3]">
      <PetalDrift themeId="wine-cream" mode="calm" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <Link href="/" className="font-serif text-[24px] font-semibold tracking-[-0.015em] text-[#f5efe3]">
          Printed For You
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/g/demo"
            className="hidden font-sans text-[13px] text-[#f5efe3]/80 transition-colors hover:text-white sm:inline"
          >
            Demo
          </Link>
          <Link
            href="/create"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#f5efe3] px-4 font-sans text-[13px] font-semibold text-[#3b171b] shadow-lg transition-transform hover:scale-[1.03]"
          >
            Make yours
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 pt-2 pb-14 sm:px-8 lg:grid-cols-[1.06fr_0.94fr] lg:pt-6">
        <div className="space-y-5">
          <p className="font-sans text-[12.5px] font-medium text-[#e6cfa8]">
            Made for phones · No coding needed
          </p>

          <h1 className="font-serif text-[40px] leading-[1.06] font-semibold tracking-[-0.02em] sm:text-[58px]">
            Send a 2027 New Year card they&apos;ll actually save.
          </h1>

          <p className="max-w-lg font-sans text-[15.5px] leading-[1.68] text-[#f5efe3]/80">
            Add your photos, 2026 recap, bucket list, song, and a short letter in a few minutes. Download a heart QR code — when they scan it, they only see the finished card with zero edit buttons.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/create"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#f5efe3] px-6 font-sans text-[14px] font-semibold text-[#3b171b] shadow-[0_14px_30px_rgba(0,0,0,0.4)] transition-transform hover:scale-[1.02]"
            >
              Create your card
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/g/demo"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 bg-black/20 px-5 font-sans text-[14px] font-medium text-[#f5efe3] transition-colors hover:bg-white/10"
            >
              Couple demo
            </Link>
            <Link
              href="/g/demo-bestie"
              className="font-sans text-[13.5px] text-[#e6cfa8] underline underline-offset-4 hover:text-white"
            >
              Bestie demo
            </Link>
          </div>

          <div className="grid gap-3 pt-3 sm:grid-cols-3">
            <div className="foil-hairline rounded-[14px] bg-black/22 p-4">
              <QrCode className="h-4 w-4 text-[#e6cfa8]" />
              <p className="mt-2 font-sans text-[14px] font-semibold">Heart &amp; Classic QR</p>
              <p className="mt-1 font-sans text-[12px] leading-relaxed text-[#f5efe3]/65">
                Download a sharp PNG right here. No ad redirects.
              </p>
            </div>
            <div className="foil-hairline rounded-[14px] bg-black/22 p-4">
              <Heart className="h-4 w-4 text-[#e6cfa8]" />
              <p className="mt-2 font-sans text-[14px] font-semibold">Clean gift view</p>
              <p className="mt-1 font-sans text-[12px] leading-relaxed text-[#f5efe3]/65">
                No &ldquo;Add Photo&rdquo; or editor clutter on their screen.
              </p>
            </div>
            <div className="foil-hairline rounded-[14px] bg-black/22 p-4">
              <ShieldCheck className="h-4 w-4 text-[#e6cfa8]" />
              <p className="mt-2 font-sans text-[14px] font-semibold">Edit anytime</p>
              <p className="mt-1 font-sans text-[12px] leading-relaxed text-[#f5efe3]/65">
                Fix typos with your private link without changing the QR.
              </p>
            </div>
          </div>
        </div>

        {/* Live mobile-first preview */}
        <div className="relative flex flex-col items-center">
          <div className="w-full max-w-[420px]">
            <GiftExperience initialCard={DEMO_CARDS.demo} embedded startAt="cover" />
          </div>
          <p className="font-sans text-[12px] text-[#e6cfa8]/70">
            Tap the seal above to try it
          </p>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-8">
        <div className="foil-hairline rounded-[18px] bg-black/22 p-5 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-[28px] font-semibold sm:text-[32px]">
                3 colors to pick from
              </h2>
              <p className="mt-1 font-sans text-[13.5px] text-[#f5efe3]/70">
                Every theme works well on both Android and iPhone.
              </p>
            </div>
            <Link
              href="/create"
              className="font-sans text-[13px] font-medium text-[#e6cfa8] underline underline-offset-4 hover:text-white"
            >
              Try them now →
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {THEME_LIST.map((t) => (
              <div
                key={t.id}
                className="overflow-hidden rounded-[14px] border border-white/12"
                style={{ backgroundColor: t.bgDeep }}
              >
                <div
                  className="flex h-28 items-center justify-center p-4"
                  style={{
                    background: `radial-gradient(circle at 70% 20%, ${t.bgGlow}, ${t.bg})`,
                  }}
                >
                  <div
                    className="cotton-paper rounded-[10px] px-5 py-2.5 shadow-lg"
                    style={{ backgroundColor: t.paper, color: t.ink }}
                  >
                    <p className="font-serif text-[22px] font-semibold leading-none">
                      Happy 2027
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="font-sans text-[14px] font-semibold">{t.name}</p>
                    <p className="font-sans text-[11.5px] text-[#f5efe3]/60">
                      {t.tagline}
                    </p>
                  </div>
                  <div className="flex -space-x-1">
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: t.bg }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: t.paper }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: t.accent }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/10 px-4 py-7 font-sans text-[12px] text-[#f5efe3]/55 sm:px-8">
        <span>Printed For You · 2027</span>
        <div className="flex items-center gap-5">
          <Link href="/g/demo" className="hover:text-white">
            Couple demo
          </Link>
          <Link href="/g/demo-bestie" className="hover:text-white">
            Bestie demo
          </Link>
          <Link href="/create" className="hover:text-white">
            Create card
          </Link>
          <Link href="/privacy" className="hover:text-white">
            Privacy
          </Link>
        </div>
      </footer>
    </main>
  );
}
