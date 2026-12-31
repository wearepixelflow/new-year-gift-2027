import { NextRequest, NextResponse } from "next/server";
import { uploadImageBuffer } from "@/lib/storage";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const ALLOWED_TYPES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/gif",
]);
const MAX_BYTES = 2.5 * 1024 * 1024; // 2.5 MB per single compressed image

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const limit = checkRateLimit(`upload:${ip}`, 40, 60_000);
    if (!limit.ok) {
      return NextResponse.json(
        { error: "Too many uploads. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const form = await req.formData();
    const file = form.get("file");
    const folderRaw = form.get("folder");
    const folder = typeof folderRaw === "string" ? folderRaw : "pending";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image provided." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Please upload a JPG, PNG, WebP, or GIF image." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image is too large (max 2.5 MB after compression)." },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const url = await uploadImageBuffer(folder, buffer, file.type);

    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      { error: "Could not upload image. Please try again." },
      { status: 500 }
    );
  }
}
