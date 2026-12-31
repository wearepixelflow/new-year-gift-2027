import { NextRequest, NextResponse } from "next/server";
import { giftDraftSchema } from "@/lib/validation";
import { createGiftCard, isSupabaseConfigured } from "@/lib/storage";
import { validateAndConsumeAccessCode, isAccessGateEnabled } from "@/lib/access";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    storage: isSupabaseConfigured() ? "supabase" : "local",
    accessGateEnabled: isAccessGateEnabled(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const limit = checkRateLimit(`create:${ip}`, 12, 60_000);
    if (!limit.ok) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute and try again." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const { accessCode, ...rawDraft } = body || {};

    const gate = await validateAndConsumeAccessCode(accessCode);
    if (!gate.ok) {
      return NextResponse.json(
        { error: gate.error || "Access denied." },
        { status: 403 }
      );
    }

    const parsed = giftDraftSchema.safeParse(rawDraft);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check a few fields and try again.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { card, editKey } = await createGiftCard(parsed.data);

    return NextResponse.json(
      {
        id: card.id,
        editKey,
        card,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/gifts error:", err);
    return NextResponse.json(
      { error: "Could not save your gift card right now." },
      { status: 500 }
    );
  }
}
