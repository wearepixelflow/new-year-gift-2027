import { createClient } from "@supabase/supabase-js";

export function isAccessGateEnabled(): boolean {
  return process.env.ACCESS_GATE_ENABLED === "true";
}

/**
 * Validates and atomically claims a Topmate license/access code.
 * Uses the Postgres `claim_access_code` RPC to eliminate double-redeem race conditions.
 */
export async function validateAndConsumeAccessCode(
  codeRaw: string | undefined
): Promise<{ ok: boolean; error?: string }> {
  if (!isAccessGateEnabled()) return { ok: true };

  const code = (codeRaw || "").trim().toUpperCase();
  if (!code) {
    return {
      ok: false,
      error: "Please enter the access code from your order.",
    };
  }

  // Optional static env-list mode (e.g. TOPMATE_ACCESS_CODES=NY27-TEAM,NY27-VIP)
  const envList = (process.env.TOPMATE_ACCESS_CODES || "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  if (envList.includes(code)) {
    return { ok: true };
  }

  const rawUrl = process.env.SUPABASE_URL;
  const url = rawUrl ? rawUrl.trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "") : "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    return { ok: false, error: "Invalid access code." };
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("claim_access_code", {
    p_code: code,
  });

  if (error) {
    console.error("claim_access_code RPC error:", error.message);
    return {
      ok: false,
      error: "Could not verify access code right now. Please try again.",
    };
  }

  if (data && typeof data === "object" && "ok" in data) {
    const res = data as { ok: boolean; error?: string };
    return res.ok
      ? { ok: true }
      : { ok: false, error: res.error || "Invalid access code." };
  }

  return { ok: false, error: "Invalid access code." };
}
