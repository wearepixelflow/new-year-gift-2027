import { ImageResponse } from "next/og";
import { getGiftCard } from "@/lib/storage";
import { getTheme } from "@/lib/themes";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  const card = await getGiftCard(id);
  const theme = getTheme(card?.theme);

  const recipient = (card?.recipientName || "You").toUpperCase();
  const sender = card?.senderName || "Someone special";
  const year = String(card?.year || 2027);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.bgDeep,
          backgroundImage: `linear-gradient(145deg, ${theme.bg} 0%, ${theme.bgDeep} 65%, ${theme.bg} 100%)`,
          padding: 48,
        }}
      >
        <div
          style={{
            width: 820,
            height: 460,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.paper,
            borderRadius: 24,
            boxShadow: "0 28px 60px rgba(0,0,0,0.48)",
            border: `2px solid ${theme.accentSoft}`,
            textAlign: "center",
            padding: 48,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 5,
              color: theme.inkMuted,
              marginBottom: 18,
            }}
          >
            {`FOR ${recipient}`}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 78,
              fontWeight: 700,
              color: theme.ink,
              lineHeight: 1.05,
            }}
          >
            Happy New Year
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 600,
              color: theme.accent,
              marginTop: 8,
            }}
          >
            {year}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 24,
              color: theme.inkMuted,
              marginTop: 28,
            }}
          >
            {`From ${sender} · Tap to open`}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
