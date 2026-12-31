import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { nanoid } from "nanoid";
import { DEMO_CARDS } from "./demo-data";
import type { BucketChoice, GiftCardData, GiftCardDraft } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const CARDS_FILE = path.join(DATA_DIR, "cards.json");

interface StoredRecord {
  data: GiftCardData;
  editKeyHash: string;
}

type LocalDb = Record<string, StoredRecord>;

function normalizeSupabaseUrl(raw: string | undefined): string {
  if (!raw) return "";
  return raw.trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
}

export function getSupabaseClient(): SupabaseClient | null {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getStorageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET || "gift-media";
}

function hashKey(key: string): string {
  return crypto.createHash("sha256").update(key).digest("hex");
}

function safeCompareHash(inputKey: string, storedHash: string): boolean {
  const incoming = Buffer.from(hashKey(inputKey), "hex");
  const expected = Buffer.from(storedHash, "hex");
  if (incoming.length !== expected.length) return false;
  return crypto.timingSafeEqual(incoming, expected);
}

async function readLocalDb(): Promise<LocalDb> {
  try {
    const raw = await fs.readFile(CARDS_FILE, "utf8");
    return JSON.parse(raw) as LocalDb;
  } catch {
    return {};
  }
}

async function writeLocalDb(db: LocalDb): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CARDS_FILE, JSON.stringify(db, null, 2), "utf8");
}

/**
 * Uploads an image buffer directly to Supabase Storage (production) or /public/uploads (local dev).
 * CRITICAL: Never silently falls back to local disk when Supabase is configured!
 */
export async function uploadImageBuffer(
  folder: string,
  buffer: Buffer,
  mime: string
): Promise<string> {
  const allowedMimes = new Set(["image/webp", "image/jpeg", "image/png", "image/gif"]);
  const safeMime = allowedMimes.has(mime) ? mime : "image/webp";
  const ext = safeMime === "image/jpeg" ? "jpg" : safeMime.split("/")[1] || "webp";
  const fileName = `${nanoid(10)}.${ext}`;
  const safeFolder = folder.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || "shared";

  const supabase = getSupabaseClient();
  if (supabase) {
    const bucket = getStorageBucket();
    const objectPath = `${safeFolder}/${fileName}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(objectPath, buffer, {
        contentType: safeMime,
        cacheControl: "31536000",
        upsert: false,
      });

    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
    if (!data?.publicUrl) {
      throw new Error("Could not generate public URL for uploaded image.");
    }
    return data.publicUrl;
  }

  // Local dev fallback only when Supabase env vars are NOT set
  const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, fileName), buffer);
  return `/uploads/${safeFolder}/${fileName}`;
}

async function persistDataUrlIfNeeded(
  cardId: string,
  url: string
): Promise<string> {
  if (!url || !url.startsWith("data:image/")) return url;
  const match = url.match(/^data:(image\/(?:webp|jpeg|png|gif));base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image format.");
  }
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.byteLength > 2.5 * 1024 * 1024) {
    throw new Error("One of your images is too large. Please try a smaller photo.");
  }
  return uploadImageBuffer(cardId, buffer, match[1]);
}

async function normalizeMedia(
  cardId: string,
  draft: GiftCardDraft
): Promise<GiftCardDraft> {
  const photos = await Promise.all(
    draft.photos.map(async (photo) => ({
      ...photo,
      url: await persistDataUrlIfNeeded(cardId, photo.url),
    }))
  );

  const soundtrack = await Promise.all(
    draft.soundtrack.map(async (track) => ({
      ...track,
      coverUrl: track.coverUrl
        ? await persistDataUrlIfNeeded(cardId, track.coverUrl)
        : "",
    }))
  );

  return { ...draft, photos, soundtrack };
}

export async function getGiftCard(id: string): Promise<GiftCardData | null> {
  if (id in DEMO_CARDS) {
    return DEMO_CARDS[id];
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("gift_cards")
      .select("payload")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      console.error("getGiftCard Supabase error:", error.message);
      throw new Error("Could not load gift card.");
    }
    return (data?.payload as GiftCardData) ?? null;
  }

  const db = await readLocalDb();
  return db[id]?.data ?? null;
}

export async function createGiftCard(
  draft: GiftCardDraft
): Promise<{ card: GiftCardData; editKey: string }> {
  const id = nanoid(10);
  const editKey = nanoid(24);
  const now = new Date().toISOString();

  const normalized = await normalizeMedia(id, draft);
  const card: GiftCardData = {
    ...normalized,
    id,
    reply: null,
    createdAt: now,
    updatedAt: now,
  };

  const editKeyHash = hashKey(editKey);
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("gift_cards").insert({
      id,
      edit_key_hash: editKeyHash,
      payload: card,
      created_at: now,
      updated_at: now,
    });
    if (error) {
      throw new Error(`Failed to save gift card: ${error.message}`);
    }
    return { card, editKey };
  }

  const db = await readLocalDb();
  db[id] = { data: card, editKeyHash };
  await writeLocalDb(db);
  return { card, editKey };
}

export async function verifyEditKey(
  id: string,
  editKey: string
): Promise<boolean> {
  if (!editKey) return false;

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("gift_cards")
      .select("edit_key_hash")
      .eq("id", id)
      .maybeSingle();
    if (error || !data?.edit_key_hash) return false;
    return safeCompareHash(editKey, data.edit_key_hash);
  }

  const db = await readLocalDb();
  const record = db[id];
  if (!record) return false;
  return safeCompareHash(editKey, record.editKeyHash);
}

export async function updateGiftCard(
  id: string,
  editKey: string,
  draft: GiftCardDraft
): Promise<GiftCardData | null> {
  const allowed = await verifyEditKey(id, editKey);
  if (!allowed) return null;

  const existing = await getGiftCard(id);
  if (!existing) return null;

  const normalized = await normalizeMedia(id, draft);
  const now = new Date().toISOString();

  const existingChoices = new Map(
    existing.bucketList.map((b) => [b.id, b.choice])
  );
  const mergedBucket = normalized.bucketList.map((item) => ({
    ...item,
    choice: existingChoices.get(item.id) ?? item.choice,
  }));

  const updated: GiftCardData = {
    ...normalized,
    id,
    bucketList: mergedBucket,
    reply: existing.reply ?? null,
    createdAt: existing.createdAt,
    updatedAt: now,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from("gift_cards")
      .update({ payload: updated, updated_at: now })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return updated;
  }

  const db = await readLocalDb();
  if (!db[id]) return null;
  db[id].data = updated;
  await writeLocalDb(db);
  return updated;
}

export async function updateBucketChoice(
  id: string,
  itemId: string,
  choice: BucketChoice
): Promise<GiftCardData | null> {
  if (id in DEMO_CARDS) {
    return DEMO_CARDS[id];
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    // Atomic JSONB update inside Postgres — eliminates rapid-tap race conditions!
    const { data, error } = await supabase.rpc("set_bucket_item_choice", {
      p_card_id: id,
      p_item_id: itemId,
      p_choice: choice,
    });
    if (error) {
      throw new Error(`Could not update bucket item: ${error.message}`);
    }
    return (data as GiftCardData) ?? null;
  }

  const db = await readLocalDb();
  if (!db[id]) return null;
  const now = new Date().toISOString();
  const updated: GiftCardData = {
    ...db[id].data,
    bucketList: db[id].data.bucketList.map((item) =>
      item.id === itemId ? { ...item, choice } : item
    ),
    updatedAt: now,
  };
  db[id].data = updated;
  await writeLocalDb(db);
  return updated;
}

export async function saveRecipientReply(
  id: string,
  message: string
): Promise<GiftCardData | null> {
  const now = new Date().toISOString();
  if (id in DEMO_CARDS) {
    return {
      ...DEMO_CARDS[id],
      reply: { message, createdAt: now },
    };
  }

  const existing = await getGiftCard(id);
  if (!existing) return null;

  const updated: GiftCardData = {
    ...existing,
    reply: { message, createdAt: now },
    updatedAt: now,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from("gift_cards")
      .update({ payload: updated, updated_at: now })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return updated;
  }

  const db = await readLocalDb();
  if (!db[id]) return null;
  db[id].data = updated;
  await writeLocalDb(db);
  return updated;
}
