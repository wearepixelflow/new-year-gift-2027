import Link from "next/link";
import type { Metadata } from "next";
import { getGiftCard, verifyEditKey } from "@/lib/storage";
import { GiftBuilder } from "@/components/builder/GiftBuilder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit your card · Printed For You",
  robots: { index: false, follow: false, nocache: true },
};

export default async function EditGiftPage(context: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ key?: string }>;
}) {
  const { id } = await context.params;
  const { key } = await context.searchParams;

  const card = await getGiftCard(id);
  const allowed = key ? await verifyEditKey(id, key) : false;

  if (!card || !allowed || !key) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-[#2c090d] px-6 text-center text-[#fbf0de]">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#d8b4aa]">
          Private Edit Link Required
        </p>
        <h1 className="mt-3 font-serif text-5xl font-medium italic">
          Can&apos;t unlock this card
        </h1>
        <p className="mt-3 max-w-sm font-mono text-xs leading-relaxed text-[#f3e2c7]/75">
          Open the exact secret edit link you saved right after generating the QR code.
        </p>
        <Link
          href="/create"
          className="mt-7 rounded-full bg-[#fbf0de] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#4b161a]"
        >
          Make a new gift
        </Link>
      </main>
    );
  }

  return <GiftBuilder mode="edit" initialCard={card} editKey={key} />;
}
