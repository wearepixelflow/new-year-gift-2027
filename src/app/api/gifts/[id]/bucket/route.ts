import { NextRequest, NextResponse } from "next/server";
import { bucketUpdateSchema } from "@/lib/validation";
import { updateBucketChoice } from "@/lib/storage";

export const runtime = "nodejs";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = bucketUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid bucket update." }, { status: 400 });
    }

    const updated = await updateBucketChoice(
      id,
      parsed.data.itemId,
      parsed.data.choice
    );
    if (!updated) {
      return NextResponse.json({ error: "Gift card not found." }, { status: 404 });
    }

    return NextResponse.json({ bucketList: updated.bucketList });
  } catch (err) {
    console.error("PATCH /api/gifts/[id]/bucket error:", err);
    return NextResponse.json(
      { error: "Could not save choice." },
      { status: 500 }
    );
  }
}
