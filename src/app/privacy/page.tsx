import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Lock, ShieldCheck, Trash2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy · Printed For You",
};

export default function PrivacyPage() {
  return (
    <main className="velvet-surface min-h-dvh bg-[#1c0609] px-4 py-10 text-[#f5efe3] sm:px-8">
      <div className="mx-auto max-w-2xl space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-[#e6cfa8] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back home
        </Link>

        <div className="space-y-3">
          <h1 className="font-serif text-[40px] leading-tight font-semibold">
            Your privacy matters
          </h1>
          <p className="font-sans text-[15px] leading-relaxed text-[#f5efe3]/75">
            These cards hold personal photos and letters meant for one person. Here is exactly how we handle them — in plain English.
          </p>
        </div>

        <div className="space-y-4">
          <div className="foil-hairline flex gap-4 rounded-[16px] bg-black/25 p-5">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#e6cfa8]" />
            <div className="space-y-1">
              <h2 className="font-sans text-[15px] font-semibold">
                Private links, never indexed by Google
              </h2>
              <p className="font-sans text-[13.5px] leading-relaxed text-[#f5efe3]/72">
                Every gift uses a random, unguessable link and sends <code className="rounded bg-white/10 px-1.5 py-0.5 text-[12px]">noindex</code> headers so search engines never list your card or photos.
              </p>
            </div>
          </div>

          <div className="foil-hairline flex gap-4 rounded-[16px] bg-black/25 p-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#e6cfa8]" />
            <div className="space-y-1">
              <h2 className="font-sans text-[15px] font-semibold">
                No ads, no selling your photos
              </h2>
              <p className="font-sans text-[13.5px] leading-relaxed text-[#f5efe3]/72">
                Photos are resized in your browser before uploading and stored solely to display your card when your recipient scans the QR code. We never show ads or share your data.
              </p>
            </div>
          </div>

          <div className="foil-hairline flex gap-4 rounded-[16px] bg-black/25 p-5">
            <Trash2 className="mt-0.5 h-5 w-5 shrink-0 text-[#e6cfa8]" />
            <div className="space-y-1">
              <h2 className="font-sans text-[15px] font-semibold">
                Delete anytime
              </h2>
              <p className="font-sans text-[13.5px] leading-relaxed text-[#f5efe3]/72">
                If you ever want your gift card and photos removed permanently, simply reach out with your card link or order details and we will delete both the card record and every stored photo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
