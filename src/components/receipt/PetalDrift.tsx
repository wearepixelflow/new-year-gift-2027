"use client";

import { useEffect, useRef } from "react";
import type { ThemeId } from "@/lib/types";

interface PetalDriftProps {
  themeId: ThemeId;
  mode?: "calm" | "bloom";
  /** Incrementing this number triggers a soft outward flutter burst (e.g. photo swipe) */
  burstKey?: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  tumblePhase: number;
  tumbleSpeed: number;
  opacity: number;
  color: string;
  shade: string;
  depth: number; // 0 = far, 1 = mid, 2 = near soft-focus
  burst?: boolean;
  life?: number;
}

const PETAL_PALETTES: Record<ThemeId, Array<[string, string]>> = {
  "wine-cream": [
    ["#f2cfd0", "#d4989c"],
    ["#e6adb3", "#be7680"],
    ["#f7ebe4", "#dfc2be"],
    ["#cf7b84", "#964651"],
  ],
  "midnight-gold": [
    ["#f4e9d6", "#d2b88f"],
    ["#fbf7ef", "#dcd2c2"],
    ["#e8cfa0", "#be9b63"],
    ["#e7d7d0", "#c2a8a0"],
  ],
  "matcha-linen": [
    ["#f7ebe0", "#dcc3b2"],
    ["#f4d8d2", "#d6a59e"],
    ["#fcf8ee", "#dcd5c4"],
    ["#e8c6bc", "#c4968c"],
  ],
};

function makePetal(
  w: number,
  h: number,
  palette: Array<[string, string]>,
  spawnAtTop: boolean,
  bloom: boolean
): Petal {
  const [color, shade] = palette[Math.floor(Math.random() * palette.length)];
  const depthRoll = Math.random();
  const depth = depthRoll < 0.34 ? 0 : depthRoll < 0.8 ? 1 : 2;

  const baseSize = bloom
    ? depth === 0
      ? 6.5 + Math.random() * 3.5
      : depth === 1
      ? 10 + Math.random() * 5.5
      : 14.5 + Math.random() * 6
    : depth === 0
    ? 5.5 + Math.random() * 3
    : depth === 1
    ? 8.5 + Math.random() * 4.5
    : 12 + Math.random() * 5;

  // Prefer outer edges slightly so reading text stays effortless
  const edgeBias = Math.random() < 0.62;
  const x = edgeBias
    ? Math.random() < 0.5
      ? Math.random() * w * 0.24
      : w - Math.random() * w * 0.24
    : Math.random() * w;

  return {
    x,
    y: spawnAtTop ? -28 - Math.random() * 80 : Math.random() * h,
    vx: (Math.random() - 0.5) * 0.18,
    vy: (0.28 + Math.random() * 0.42) * (depth === 2 ? 1.2 : depth === 0 ? 0.72 : 1),
    size: baseSize,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.014,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.008 + Math.random() * 0.012,
    swayAmp: 0.28 + Math.random() * 0.52,
    tumblePhase: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.012 + Math.random() * 0.016,
    opacity:
      depth === 0
        ? bloom
          ? 0.42
          : 0.28
        : depth === 1
        ? bloom
          ? 0.78
          : 0.56
        : bloom
        ? 0.58
        : 0.36,
    color,
    shade,
    depth,
  };
}

function drawPetalShape(ctx: CanvasRenderingContext2D, p: Petal) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);

  // Subtle 3D tumble via scaleY oscillation
  const tumble = 0.48 + 0.52 * Math.abs(Math.cos(p.tumblePhase));
  ctx.scale(1, tumble);

  const s = p.size;
  ctx.globalAlpha = p.opacity;

  // Soft depth blur for near foreground petals
  if (p.depth === 2) {
    ctx.shadowColor = p.shade;
    ctx.shadowBlur = 8;
  }

  // Soft organic rose petal silhouette
  const grad = ctx.createRadialGradient(-s * 0.18, -s * 0.28, s * 0.1, 0, 0, s * 1.1);
  grad.addColorStop(0, p.color);
  grad.addColorStop(1, p.shade);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(0, s * 0.92);
  ctx.bezierCurveTo(s * 0.92, s * 0.58, s * 1.05, -s * 0.38, s * 0.26, -s * 0.85);
  ctx.quadraticCurveTo(0, -s * 0.58, -s * 0.26, -s * 0.85);
  ctx.bezierCurveTo(-s * 1.05, -s * 0.38, -s * 0.92, s * 0.58, 0, s * 0.92);
  ctx.closePath();
  ctx.fill();

  // Delicate center highlight vein
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = Math.max(0.6, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.72);
  ctx.quadraticCurveTo(s * 0.08, 0, 0, -s * 0.52);
  ctx.stroke();

  ctx.restore();
}

export function PetalDrift({
  themeId,
  mode = "calm",
  burstKey = 0,
}: PetalDriftProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; lastX: number; vx: number }>({
    x: -999,
    y: -999,
    active: false,
    lastX: 0,
    vx: 0,
  });
  const petalsRef = useRef<Petal[]>([]);
  const modeRef = useRef(mode);
  const themeRef = useRef(themeId);

  modeRef.current = mode;
  themeRef.current = themeId;

  // Trigger soft petal puff when user swipes photos
  useEffect(() => {
    if (burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const palette = PETAL_PALETTES[themeRef.current] ?? PETAL_PALETTES["wine-cream"];

    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const [color, shade] = palette[Math.floor(Math.random() * palette.length)];
      petalsRef.current.push({
        x: w * 0.5 + side * (45 + Math.random() * 55),
        y: h * (0.34 + Math.random() * 0.18),
        vx: side * (1.2 + Math.random() * 1.4),
        vy: -0.6 - Math.random() * 0.9,
        size: 8 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        spin: side * (0.03 + Math.random() * 0.03),
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.02,
        swayAmp: 0.45,
        tumblePhase: Math.random() * Math.PI * 2,
        tumbleSpeed: 0.03,
        opacity: 0.85,
        color,
        shade,
        depth: 1,
        burst: true,
        life: 1,
      });
    }
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    function syncCount() {
      const target = modeRef.current === "bloom" ? 22 : 10;
      const palette = PETAL_PALETTES[themeRef.current] ?? PETAL_PALETTES["wine-cream"];
      const regular = petalsRef.current.filter((p) => !p.burst);
      if (regular.length < target) {
        const needed = target - regular.length;
        for (let i = 0; i < needed; i++) {
          petalsRef.current.push(
            makePetal(width, height, palette, regular.length > 0, modeRef.current === "bloom")
          );
        }
      } else if (regular.length > target) {
        let removeLeft = regular.length - target;
        petalsRef.current = petalsRef.current.filter((p) => {
          if (!p.burst && removeLeft > 0) {
            removeLeft--;
            return false;
          }
          return true;
        });
      }
    }

    syncCount();

    function onMove(clientX: number, clientY: number) {
      const p = pointerRef.current;
      if (p.active) {
        p.vx = (clientX - p.lastX) * 0.12;
      }
      p.x = clientX;
      p.y = clientY;
      p.lastX = clientX;
      p.active = true;
    }

    const handleMouse = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const handleTouch = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const handleLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener("mousemove", handleMouse, { passive: true });
    window.addEventListener("touchmove", handleTouch, { passive: true });
    window.addEventListener("mouseleave", handleLeave);

    function tick() {
      if (!ctx) return;
      if (document.hidden) {
        raf = requestAnimationFrame(tick);
        return;
      }

      syncCount();
      ctx.clearRect(0, 0, width, height);

      const ptr = pointerRef.current;
      const palette = PETAL_PALETTES[themeRef.current] ?? PETAL_PALETTES["wine-cream"];

      const nextList: Petal[] = [];

      for (const p of petalsRef.current) {
        p.swayPhase += p.swaySpeed;
        p.tumblePhase += p.tumbleSpeed;

        // Gentle cursor / touch repel swirl
        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const distSq = dx * dx + dy * dy;
          const radius = 115;
          if (distSq < radius * radius && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / radius) * 0.42;
            p.vx += (dx / dist) * force + ptr.vx * 0.04;
            p.vy += (dy / dist) * force * 0.45;
            p.spin += (dx > 0 ? 1 : -1) * 0.0025;
          }
        }

        if (p.burst) {
          p.vy += 0.032; // soft gravity
          p.vx *= 0.985;
          p.life = (p.life ?? 1) - 0.015;
          p.opacity = Math.max(0, (p.life ?? 0) * 0.85);
          if ((p.life ?? 0) <= 0) continue;
        } else {
          p.vx *= 0.97;
          p.vy += (0.42 - p.vy) * 0.008;
        }

        p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
        p.y += p.vy;
        p.angle += p.spin;
        p.spin *= 0.992;

        if (!p.burst && p.y > height + 36) {
          nextList.push(makePetal(width, height, palette, true, modeRef.current === "bloom"));
          continue;
        }
        if (!p.burst && (p.x < -50 || p.x > width + 50)) {
          p.x = p.x < -50 ? width + 30 : -30;
        }

        drawPetalShape(ctx, p);
        nextList.push(p);
      }

      petalsRef.current = nextList;
      ptr.vx *= 0.85;
      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchmove", handleTouch);
      window.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      aria-hidden="true"
    />
  );
}
