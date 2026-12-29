import React, { useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

export interface GlowCursorProps {
  /** Primary glow trail color (hex). Defaults to contrasting Electric Blue #5f8bff. */
  color?: string;
  /** Contrasting accent color for light surfaces and secondary click sparks. */
  contrastColor?: string;
  /** Overall brightness / opacity multiplier. */
  intensity?: number;
  /** Core ribbon stroke width in CSS pixels. */
  trailWidth?: number;
  /** Trail persistence duration in seconds. */
  linger?: number;
  /** Outer glow blur multiplier. */
  glow?: number;
  /** Emit radial neon particles on pointer click or tap. */
  clickBurst?: boolean;
  /** Default surface theme ("dark" uses additive glow; "light" uses rich cobalt pigment). */
  theme?: "dark" | "light";
  /** Optional container className. */
  className?: string;
  children: React.ReactNode;
}

interface TrailPoint {
  x: number;
  y: number;
  t: number;
  darkSurface: boolean;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  size: number;
  accent: boolean;
  darkSurface: boolean;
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
  if (Number.isNaN(n)) return [95, 139, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function GlowCursor({
  color = "#5f8bff",
  contrastColor = "#FF5A1F",
  intensity = 1.3,
  trailWidth = 3,
  linger = 1.4,
  glow = 1.2,
  clickBurst = true,
  theme = "dark",
  className,
  children,
}: GlowCursorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const propsRef = useRef({
    color,
    contrastColor,
    intensity,
    trailWidth,
    linger,
    glow,
    clickBurst,
    theme,
  });
  propsRef.current = {
    color,
    contrastColor,
    intensity,
    trailWidth,
    linger,
    glow,
    clickBurst,
    theme,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const trail: TrailPoint[] = [];
    const bursts: BurstParticle[] = [];
    let pointerInside = false;
    let pointerX = 0;
    let pointerY = 0;
    let onDark = propsRef.current.theme === "dark";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const detectDarkSurface = (target: EventTarget | null) => {
      const el = target instanceof HTMLElement ? target : null;
      if (!el) return propsRef.current.theme === "dark";
      const zone = el.closest("[data-glow-theme]") as HTMLElement | null;
      if (zone?.dataset.glowTheme === "light") return false;
      if (zone?.dataset.glowTheme === "dark") return true;
      return propsRef.current.theme === "dark";
    };

    const isInsideContainer = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const inside = isInsideContainer(e.clientX, e.clientY);
      pointerInside = inside;
      if (!inside) return;

      onDark = detectDarkSurface(e.target);
      pointerX = e.clientX;
      pointerY = e.clientY;

      const now = performance.now();
      const last = trail[trail.length - 1];
      if (!last || Math.hypot(pointerX - last.x, pointerY - last.y) >= 2.2) {
        trail.push({ x: pointerX, y: pointerY, t: now, darkSurface: onDark });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!propsRef.current.clickBurst) return;
      if (!isInsideContainer(e.clientX, e.clientY)) return;

      const dark = detectDarkSurface(e.target);
      const x = e.clientX;
      const y = e.clientY;
      const now = performance.now();
      const count = e.pointerType === "touch" ? 12 : 16;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 145;
        bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          born: now,
          life: 480 + Math.random() * 240,
          size: 1.8 + Math.random() * 2.2,
          accent: i % 3 === 0,
          darkSurface: dark,
        });
      }
    };

    const onWindowBlur = () => {
      pointerInside = false;
    };

    // Re-evaluate surface tone on scroll so cursor glow adapts smoothly between bands
    const onScroll = () => {
      if (!pointerInside) return;
      const el = document.elementFromPoint(pointerX, pointerY);
      if (el) onDark = detectDarkSurface(el);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", onWindowBlur);

    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const p = propsRef.current;
      const [r, g, b] = parseHex(p.color);
      const [cr, cg, cb] = parseHex(p.contrastColor);
      const lingerMs = Math.max(200, p.linger * 1000);

      while (trail.length > 0 && now - trail[0].t > lingerMs) {
        trail.shift();
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (trail.length > 1) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          const age = (now - curr.t) / lingerMs;
          const life = Math.max(0, 1 - age);
          const curve = life * life;
          const darkMode = curr.darkSurface;

          if (Math.hypot(curr.x - prev.x, curr.y - prev.y) > 160) continue;

          ctx.globalCompositeOperation = darkMode ? "lighter" : "source-over";

          const sr = darkMode ? r : 36;
          const sg = darkMode ? g : 87;
          const sb = darkMode ? b : 255;

          const haloAlpha = Math.min(1, curve * 0.34 * p.intensity * (darkMode ? 1 : 0.45));
          ctx.strokeStyle = `rgba(${sr}, ${sg}, ${sb}, ${haloAlpha})`;
          ctx.lineWidth = Math.max(1.5, p.trailWidth * (2.6 + p.glow * 3.1) * curve);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();

          const coreAlpha = Math.min(1, curve * 0.85 * p.intensity);
          const coreR = darkMode ? Math.min(255, r + 90) : sr;
          const coreG = darkMode ? Math.min(255, g + 80) : sg;
          const coreB = darkMode ? 255 : sb;
          ctx.strokeStyle = `rgba(${coreR}, ${coreG}, ${coreB}, ${coreAlpha})`;
          ctx.lineWidth = Math.max(0.75, p.trailWidth * (0.45 + 0.65 * curve));
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }

      if (pointerInside) {
        const darkMode = onDark;
        ctx.globalCompositeOperation = darkMode ? "lighter" : "source-over";
        const sr = darkMode ? r : 36;
        const sg = darkMode ? g : 87;
        const sb = darkMode ? b : 255;
        const orbR = 26 * p.glow;
        const grad = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, orbR);
        grad.addColorStop(
          0,
          `rgba(${sr}, ${sg}, ${sb}, ${Math.min(0.45, 0.25 * p.intensity * (darkMode ? 1 : 0.7))})`
        );
        grad.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, orbR, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const pt = bursts[i];
        const elapsed = now - pt.born;
        if (elapsed >= pt.life) {
          bursts.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.93;
        pt.vy *= 0.93;

        const alpha = Math.pow(1 - elapsed / pt.life, 1.4) * Math.min(1, p.intensity);
        const [pr, pg, pb] = pt.accent
          ? [cr, cg, cb]
          : pt.darkSurface
          ? [r, g, b]
          : [36, 87, 255];

        ctx.globalCompositeOperation = pt.darkSurface ? "lighter" : "source-over";
        ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (1 - 0.35 * (elapsed / pt.life)), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, []);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {children}
      {/* Fixed viewport canvas ensures glow cursor remains active across entire page scroll */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-screen w-screen"
      />
    </div>
  );
}
