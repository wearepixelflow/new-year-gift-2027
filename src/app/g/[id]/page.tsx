import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getGiftCard } from "@/lib/storage";
import { GiftExperience } from "@/components/receipt/GiftExperience";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await context.params;
  const card = await getGiftCard(id);
  if (!card) {
    return { title: "Gift not found" };
  }
  return {
    title: `Happy New Year, ${card.recipientName || "You"} · From ${card.senderName || "me"}`,
    description: `Tap to open your ${card.year} New Year gift card.`,
    robots: {
      index: false,
      follow: false,
      nocache: true,
    },
  };
}

export default async function GiftPage(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  const card = await getGiftCard(id);

  if (!card) {
    notFound();
  }

  // Strictly recipient-only view: zero editor UI, zero "Create yours" clutter.
  return <GiftExperience initialCard={card} />;
}
