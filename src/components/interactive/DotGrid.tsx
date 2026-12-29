import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface DotGridProps {
  baseColor?: string;
  activeColor?: string;
  shape?: "circle" | "square" | "diamond";
  dotSize?: number;
  gap?: number;
  proximity?: number;
  strength?: number;
  bounce?: number;
  tension?: number;
  returnDuration?: number;
  shockRadius?: number;
  shockStrength?: number;
  swell?: number;
  stretch?: number;
  glow?: number;
  fade?: number;
  intro?: boolean;
  opacity?: number;
  mouseInteraction?: boolean;
  clickShock?: boolean;
  className?: string;
}

interface DotParticle {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  act: number;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [58, 52, 70];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function DotGrid({
  baseColor = "#3a3446",
  activeColor = "#ffffff",
  shape = "circle",
  dotSize = 5,
  gap = 18,
  proximity = 140,
  strength = 1,
  bounce = 0.6,
  tension = 0.4,
  returnDuration = 0.8,
  shockRadius = 320,
  shockStrength = 5,
  swell = 0.8,
  stretch = 0.5,
  glow = 0.5,
  fade = 0,
  intro = true,
  opacity = 1,
  mouseInteraction = true,
  clickShock = true,
  className,
}: DotGridProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = useState(false);

  const propsRef = useRef({
    baseColor,
    activeColor,
    shape,
    dotSize,
    gap,
    proximity,
    strength,
    bounce,
    tension,
    returnDuration,
    shockRadius,
    shockStrength,
    swell,
    stretch,
    glow,
    fade,
    intro,
    opacity,
    mouseInteraction,
    clickShock,
  });
  propsRef.current = {
    baseColor,
    activeColor,
    shape,
    dotSize,
    gap,
    proximity,
    strength,
    bounce,
    tension,
    returnDuration,
    shockRadius,
    shockStrength,
    swell,
    stretch,
    glow,
    fade,
    intro,
    opacity,
    mouseInteraction,
    clickShock,
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { rootMargin: "240px 0px 240px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: DotParticle[] = [];
    let width = 1;
    let height = 1;

    const buildGrid = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const p = propsRef.current;
      const step = Math.max(8, p.dotSize + p.gap);
      const cols = Math.floor(width / step);
      const rows = Math.floor(height / step);
      const startX = (width - (cols - 1) * step) * 0.5;
      const startY = (height - (rows - 1) * step) * 0.5;

      const next: DotParticle[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = startX + c * step;
          const by = startY + r * step;
          next.push({ bx, by, x: bx, y: by, vx: 0, vy: 0, act: 0 });
        }
      }
      dots = next;
    };

    buildGrid();
    const ro = new ResizeObserver(buildGrid);
    ro.observe(wrap);

    const pointer = { x: -9999, y: -9999, prevX: -9999, prevY: -9999, vx: 0, vy: 0, inside: false };

    const onMove = (e: PointerEvent) => {
      if (!propsRef.current.mouseInteraction || reducedMotion) return;
      const r = wrap.getBoundingClientRect();
      if (
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom
      ) {
        const lx = e.clientX - r.left;
        const ly = e.clientY - r.top;
        if (pointer.inside) {
          pointer.vx = lx - pointer.prevX;
          pointer.vy = ly - pointer.prevY;
        }
        pointer.prevX = lx;
        pointer.prevY = ly;
        pointer.x = lx;
        pointer.y = ly;
        pointer.inside = true;
      } else {
        pointer.inside = false;
        pointer.vx = 0;
        pointer.vy = 0;
      }
    };

    const onDown = (e: PointerEvent) => {
      if (!propsRef.current.clickShock || reducedMotion) return;
      const r = wrap.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      ) {
        return;
      }
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      const p = propsRef.current;
      const rad = Math.max(20, p.shockRadius);
      const shockForce = p.shockStrength * 140;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = d.x - cx;
        const dy = d.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < rad && dist > 0.5) {
          const t = 1 - dist / rad;
          const imp = t * t * shockForce;
          d.vx += (dx / dist) * imp;
          d.vy += (dy / dist) * imp;
          d.act = Math.max(d.act, t);
        }
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.035, (now - lastTime) * 0.001);
      lastTime = now;

      const p = propsRef.current;
      const [br, bg, bb] = parseHex(p.baseColor);
      const [ar, ag, ab] = parseHex(p.activeColor);

      const springK = (60 + p.tension * 180) / Math.max(0.25, p.returnDuration);
      const damping = Math.exp(-dt * Math.max(2.2, (1.15 - p.bounce * 0.65) * 9.5));
      const prox = Math.max(20, p.proximity);
      const introT = p.intro && !reducedMotion ? Math.min(1, (now - startTime) / 700) : 1;

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = p.opacity;

      const halfW = width * 0.5;
      const halfH = height * 0.5;
      const maxCorner = Math.hypot(halfW, halfH) || 1;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];

        if (!reducedMotion) {
          let proxRatio = 0;
          if (pointer.inside) {
            const dx = d.x - pointer.x;
            const dy = d.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < prox && dist > 0.1) {
              proxRatio = 1 - dist / prox;
              const push = proxRatio * proxRatio * p.strength * 28;
              d.vx += (dx / dist) * push + pointer.vx * proxRatio * p.strength * 1.4;
              d.vy += (dy / dist) * push + pointer.vy * proxRatio * p.strength * 1.4;
            }
          }

          // Spring force back toward equilibrium (bx, by)
          const fx = (d.bx - d.x) * springK;
          const fy = (d.by - d.y) * springK;
          d.vx = (d.vx + fx * dt) * damping;
          d.vy = (d.vy + fy * dt) * damping;
          d.x += d.vx * dt;
          d.y += d.vy * dt;

          const dispRatio = Math.min(1, Math.hypot(d.x - d.bx, d.y - d.by) / 32);
          const targetAct = Math.min(1, Math.max(proxRatio, dispRatio));
          d.act += (targetAct - d.act) * Math.min(1, dt * 12);
        }

        let alphaMod = 1;
        if (p.fade > 0) {
          const edgeNorm = Math.hypot(d.bx - halfW, d.by - halfH) / maxCorner;
          alphaMod = Math.max(0, 1 - edgeNorm * p.fade);
        }
        if (introT < 1) {
          const distFromCenter = Math.hypot(d.bx - halfW, d.by - halfH) / maxCorner;
          alphaMod *= Math.max(0, Math.min(1, (introT * 1.35 - distFromCenter) * 3));
        }
        if (alphaMod <= 0.01) continue;

        const rCol = Math.round(br + (ar - br) * d.act);
        const gCol = Math.round(bg + (ag - bg) * d.act);
        const bCol = Math.round(bb + (ab - bb) * d.act);

        const baseR = p.dotSize * 0.5;
        const radius = baseR * (1 + d.act * p.swell);
        const speedMag = Math.hypot(d.vx, d.vy);
        const stretchAmt = Math.min(1.8, (speedMag / 240) * p.stretch);

        ctx.save();
        ctx.translate(d.x, d.y);
        if (stretchAmt > 0.02) {
          ctx.rotate(Math.atan2(d.vy, d.vx));
          ctx.scale(1 + stretchAmt, Math.max(0.55, 1 - stretchAmt * 0.35));
        }

        if (p.glow > 0 && d.act > 0.06) {
          ctx.shadowColor = `rgba(${ar}, ${ag}, ${ab}, ${d.act * p.glow})`;
          ctx.shadowBlur = 14 * p.glow * d.act;
        }

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alphaMod})`;
        if (p.shape === "square") {
          ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
        } else if (p.shape === "diamond") {
          ctx.beginPath();
          ctx.moveTo(0, -radius * 1.2);
          ctx.lineTo(radius * 1.2, 0);
          ctx.lineTo(0, radius * 1.2);
          ctx.lineTo(-radius * 1.2, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      pointer.vx *= 0.6;
      pointer.vy *= 0.6;

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [inView]);

  return (
    <div
      ref={wrapRef}
      className={cn("relative h-full w-full overflow-hidden", className)}
    >
      {inView && <canvas ref={canvasRef} className="block h-full w-full" />}
    </div>
  );
}
