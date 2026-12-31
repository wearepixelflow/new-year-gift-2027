import Link from "next/link";

export default function GiftNotFound() {
  return (
    <main className="velvet-surface flex min-h-dvh flex-col items-center justify-center bg-[#1c0609] px-6 text-center text-[#f5efe3]">
      <p className="font-sans text-[10px] uppercase tracking-[0.26em] text-[#c5a56c]">
        404 · Keepsake Missing
      </p>
      <h1 className="mt-3 font-serif text-5xl font-medium italic">
        This letter slipped away
      </h1>
      <p className="mt-3 max-w-sm font-body text-[15px] leading-relaxed text-[#f5efe3]/72">
        Double-check the QR code or link from the sender. It may have been typed slightly wrong.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-full bg-[#f5efe3] px-6 py-2.5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#3b171b] transition-transform hover:scale-105"
      >
        Back home
      </Link>
    </main>
  );
}
