import { NextRequest, NextResponse } from "next/server";
import { getGiftCard, updateGiftCard, verifyEditKey } from "@/lib/storage";
import { giftDraftSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const card = await getGiftCard(id);
  if (!card) {
    return NextResponse.json({ error: "Gift card not found." }, { status: 404 });
  }

  const key = req.nextUrl.searchParams.get("key") || "";
  if (key) {
    const canEdit = await verifyEditKey(id, key);
    return NextResponse.json({ card, canEdit });
  }

  return NextResponse.json({ card });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const { editKey, ...rawDraft } = body || {};

    if (!editKey || typeof editKey !== "string") {
      return NextResponse.json({ error: "Missing edit key." }, { status: 401 });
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

    const updated = await updateGiftCard(id, editKey, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Invalid edit link or card not found." },
        { status: 403 }
      );
    }

    return NextResponse.json({ card: updated });
  } catch (err) {
    console.error("PUT /api/gifts/[id] error:", err);
    return NextResponse.json(
      { error: "Could not update gift card." },
      { status: 500 }
    );
  }
}
