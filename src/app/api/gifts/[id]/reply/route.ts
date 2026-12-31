import { NextRequest, NextResponse } from "next/server";
import { replyCreateSchema } from "@/lib/validation";
import { saveRecipientReply } from "@/lib/storage";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ip = getClientIp(req.headers);
    const limit = checkRateLimit(`reply:${ip}`, 10, 60_000);
    if (!limit.ok) {
      return NextResponse.json(
        { error: "Too many replies. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = replyCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Write a short note first (up to 600 characters)." },
        { status: 400 }
      );
    }

    const updated = await saveRecipientReply(id, parsed.data.message);
    if (!updated) {
      return NextResponse.json({ error: "Gift card not found." }, { status: 404 });
    }

    return NextResponse.json({ reply: updated.reply });
  } catch (err) {
    console.error("POST /api/gifts/[id]/reply error:", err);
    return NextResponse.json(
      { error: "Could not send note." },
      { status: 500 }
    );
  }
}
