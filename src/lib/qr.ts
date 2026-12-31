import QRCode from "qrcode";

export type QrStyle = "heart" | "classic";

export interface QrRenderOptions {
  url: string;
  style: QrStyle;
  darkColor: string;
  lightColor: string;
  accentColor: string;
  size?: number;
  label?: string;
}

function insideHeart(nx: number, ny: number): boolean {
  // Normalized heart centered slightly upward for visual balance
  const x = nx * 1.18;
  const y = -ny * 1.16 + 0.16;
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y <= 0;
}

/**
 * Renders either a crisp Classic QR or a highly-scannable Heart-Shaped QR onto a PNG data URL.
 * Critical engineering detail: finder patterns and the core matrix stay 100% undistorted
 * inside a clean quiet zone, while decorative dots fill the outer heart silhouette.
 */
export async function renderQrPng(options: QrRenderOptions): Promise<string> {
  const {
    url,
    style,
    darkColor,
    lightColor,
    accentColor,
    size = 1024,
    label,
  } = options;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  // Full background
  ctx.fillStyle = lightColor;
  ctx.fillRect(0, 0, size, size);

  const qr = QRCode.create(url, { errorCorrectionLevel: "H" });
  const modules = qr.modules;
  const count = modules.size;

  if (style === "classic") {
    const pad = Math.round(size * 0.12);
    const framePad = Math.round(size * 0.05);

    ctx.strokeStyle = darkColor;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = Math.max(4, Math.round(size * 0.005));
    roundRect(
      ctx,
      framePad,
      framePad,
      size - framePad * 2,
      size - framePad * 2,
      Math.round(size * 0.06)
    );
    ctx.stroke();
    ctx.globalAlpha = 1;

    const avail = size - pad * 2 - (label ? Math.round(size * 0.07) : 0);
    const cell = avail / count;
    const offsetX = (size - count * cell) / 2;
    const offsetY = pad + (label ? -Math.round(size * 0.015) : 0);

    drawQrModules(ctx, modules, count, offsetX, offsetY, cell, darkColor);

    if (label) {
      ctx.fillStyle = darkColor;
      ctx.globalAlpha = 0.72;
      ctx.font = `600 ${Math.round(size * 0.029)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = "center";
      ctx.fillText(label, size / 2, size - Math.round(size * 0.075));
      ctx.globalAlpha = 1;
    }

    return canvas.toDataURL("image/png");
  }

  // Heart style: decorative pseudo-matrix dots clipped inside a smooth heart silhouette,
  // surrounding a razor-sharp, quiet-zone-protected square QR right in the center.
  const qrBoxSize = Math.round(size * 0.455);
  const qrCenterY = Math.round(size * 0.455);
  const qrX = Math.round((size - qrBoxSize) / 2);
  const qrY = Math.round(qrCenterY - qrBoxSize / 2);
  const quietZone = Math.round(size * 0.028);

  const cell = qrBoxSize / count;
  const dotStep = Math.max(12, Math.round(size / 54));

  // Deterministic pseudo-random helper so the heart dots stay crisp and reproducible
  let seed = 2027;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = dotStep; y < size - dotStep; y += dotStep) {
    for (let x = dotStep; x < size - dotStep; x += dotStep) {
      const nx = (x - size / 2) / (size * 0.42);
      const ny = (y - size * 0.49) / (size * 0.42);
      if (!insideHeart(nx, ny)) continue;

      // Keep clean quiet zone around the real QR matrix
      if (
        x > qrX - quietZone &&
        x < qrX + qrBoxSize + quietZone &&
        y > qrY - quietZone &&
        y < qrY + qrBoxSize + quietZone
      ) {
        continue;
      }

      const r = rand();
      // Slightly denser near center, airy stipple near rim
      const edgeDist = Math.abs(Math.pow(nx * 1.18, 2) + Math.pow(-ny * 1.16 + 0.16, 2) - 1);
      if (r < (edgeDist < 0.18 ? 0.56 : 0.72)) {
        const dotR = dotStep * (r > 0.65 ? 0.34 : r > 0.3 ? 0.28 : 0.22);
        ctx.fillStyle = r > 0.82 ? accentColor : darkColor;
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Clean protective card behind real QR
  ctx.fillStyle = lightColor;
  roundRect(
    ctx,
    qrX - quietZone * 0.75,
    qrY - quietZone * 0.75,
    qrBoxSize + quietZone * 1.5,
    qrBoxSize + quietZone * 1.5,
    Math.round(size * 0.022)
  );
  ctx.fill();

  // Draw real undistorted QR matrix
  drawQrModules(ctx, modules, count, qrX, qrY, cell, darkColor);

  if (label) {
    ctx.fillStyle = darkColor;
    ctx.globalAlpha = 0.72;
    ctx.font = `600 ${Math.round(size * 0.025)}px "IBM Plex Mono", monospace`;
    ctx.textAlign = "center";
    ctx.fillText(label, size / 2, size - Math.round(size * 0.055));
    ctx.globalAlpha = 1;
  }

  return canvas.toDataURL("image/png");
}

function isFinderModule(row: number, col: number, count: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= count - 7;
  const inBottomLeft = row >= count - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function drawQrModules(
  ctx: CanvasRenderingContext2D,
  modules: { get: (r: number, c: number) => number },
  count: number,
  offsetX: number,
  offsetY: number,
  cell: number,
  color: string
) {
  ctx.fillStyle = color;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!modules.get(r, c)) continue;
      const x = offsetX + c * cell;
      const y = offsetY + r * cell;
      if (isFinderModule(r, c, count)) {
        // Sharp crisp finder eyes for guaranteed fast camera lock
        ctx.fillRect(x, y, cell + 0.35, cell + 0.35);
      } else {
        // Gently rounded tactile data squares
        const pad = cell * 0.07;
        roundRect(ctx, x + pad, y + pad, cell - pad * 2, cell - pad * 2, cell * 0.22);
        ctx.fill();
      }
    }
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
