import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

export interface SlingButtonProps {
  onSend?: () => void;
  padColor?: string;
  iconColor?: string;
  accentColor?: string;
  wellColor?: string;
  bandColor?: string;
  size?: number;
  strokeWidth?: number;
  armAt?: number;
  maxPull?: number;
  launchSpeed?: number;
  recoil?: number;
  flight?: number;
  particles?: number;
  spread?: number;
  axis?: "any" | "x" | "y";
  tapSends?: boolean;
  disabled?: boolean;
  label?: string;
  className?: string;
}

interface BurstDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  size: number;
  color: string;
}

export default function SlingButton({
  onSend,
  padColor = "#f5f5f5",
  iconColor = "#18181b",
  accentColor = "#f5f5f5",
  wellColor = "#27272a",
  bandColor = "#52525b",
  size = 56,
  strokeWidth = 4,
  armAt = 60,
  maxPull = 300,
  launchSpeed = 2800,
  recoil = 0.25,
  flight = 120,
  particles = 28,
  spread = 90,
  axis = "any",
  tapSends = true,
  disabled = false,
  label = "Pull & release (or tap) to apply",
  className,
}: SlingButtonProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const padBtnRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [pull, setPull] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [armed, setArmed] = useState(false);
  const [launching, setLaunching] = useState(false);

  const stateRef = useRef({
    dragging: false,
    startX: 0,
    startY: 0,
    moved: false,
    px: 0,
    py: 0,
    vx: 0,
    vy: 0,
  });

  const burstsRef = useRef<BurstDot[]>([]);
  const propsRef = useRef({
    onSend,
    accentColor,
    bandColor,
    armAt,
    maxPull,
    launchSpeed,
    recoil,
    flight,
    particles,
    spread,
    axis,
    tapSends,
    disabled,
  });
  propsRef.current = {
    onSend,
    accentColor,
    bandColor,
    armAt,
    maxPull,
    launchSpeed,
    recoil,
    flight,
    particles,
    spread,
    axis,
    tapSends,
    disabled,
  };

  // Fixed full-viewport canvas for elastic bands & spark particles when pulled beyond host
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.035, (now - last) * 0.001);
      last = now;
      const st = stateRef.current;
      const p = propsRef.current;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Spring pad back when released
      if (!st.dragging && (Math.abs(st.px) > 0.25 || Math.abs(st.py) > 0.25 || Math.abs(st.vx) > 0.5 || Math.abs(st.vy) > 0.5)) {
        const k = 220;
        const damp = Math.exp(-dt * (12 + (1 - p.recoil) * 10));
        st.vx = (st.vx - st.px * k * dt) * damp;
        st.vy = (st.vy - st.py * k * dt) * damp;
        st.px += st.vx * dt;
        st.py += st.vy * dt;
        if (Math.hypot(st.px, st.py) < 0.4 && Math.hypot(st.vx, st.vy) < 4) {
          st.px = 0;
          st.py = 0;
          st.vx = 0;
          st.vy = 0;
        }
        setPull({ x: st.px, y: st.py });
      }

      // Draw twin elastic slingshot bands locked to actual well & pad viewport rects
      const host = hostRef.current;
      const padEl = padBtnRef.current;
      if (host && padEl) {
        const canvasRect = canvas.getBoundingClientRect();
        const wellRect = host.getBoundingClientRect();
        const padRect = padEl.getBoundingClientRect();

        const cx = wellRect.left + wellRect.width * 0.5 - canvasRect.left;
        const cy = wellRect.top + wellRect.height * 0.5 - canvasRect.top;
        const px = padRect.left + padRect.width * 0.5 - canvasRect.left;
        const py = padRect.top + padRect.height * 0.5 - canvasRect.top;
        const dx = px - cx;
        const dy = py - cy;
        const dist = Math.hypot(dx, dy);

        if (dist > 2) {
          const isArmedNow = Math.hypot(st.px, st.py) >= p.armAt || dist >= p.armAt;
          const anchorSpread = size * 0.42;

          // Perpendicular anchor points on the circular socket rim
          const angle = Math.atan2(dy, dx);
          const nx = -Math.sin(angle);
          const ny = Math.cos(angle);

          ctx.strokeStyle = isArmedNow ? "#FF5A1F" : p.bandColor;
          ctx.lineWidth = Math.max(
            2,
            strokeWidth * (1 - Math.min(0.45, dist / Math.max(120, p.maxPull)))
          );
          ctx.lineCap = "round";

          [-1, 1].forEach((side) => {
            ctx.beginPath();
            ctx.moveTo(cx + nx * anchorSpread * side, cy + ny * anchorSpread * side);
            ctx.lineTo(px, py);
            ctx.stroke();
          });

          // Knock out the circular pad area so bands tuck cleanly behind the handle & arrow
          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath();
          ctx.arc(px, py, Math.max(4, padRect.width * 0.48), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Update and render burst particles
      const dots = burstsRef.current;
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        const age = (now - d.born) / d.life;
        if (age >= 1) {
          dots.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vx *= 0.94;
        d.vy *= 0.94;
        d.vy += 180 * dt;

        ctx.globalAlpha = Math.max(0, 1 - age);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * (1 - age * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [size, strokeWidth]);

  const spawnParticles = (launchAngle: number) => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const canvasRect = canvas.getBoundingClientRect();
    const rect = host.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5 - canvasRect.left;
    const cy = rect.top + rect.height * 0.5 - canvasRect.top;
    const p = propsRef.current;
    const spreadRad = (p.spread * Math.PI) / 180;
    const now = performance.now();

    for (let i = 0; i < p.particles; i++) {
      const theta = launchAngle + (Math.random() - 0.5) * spreadRad;
      const spd = 220 + Math.random() * (p.launchSpeed * 0.28);
      burstsRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(theta) * spd,
        vy: Math.sin(theta) * spd,
        born: now,
        life: 480 + Math.random() * 260,
        size: 2.2 + Math.random() * 2.5,
        color: i % 3 === 0 ? "#FF5A1F" : i % 3 === 1 ? "#2457FF" : p.accentColor,
      });
    }
  };

  const triggerLaunch = (dx: number, dy: number) => {
    const p = propsRef.current;
    const dist = Math.hypot(dx, dy);
    const launchAngle = dist > 4 ? Math.atan2(-dy, -dx) : -Math.PI / 2;

    // Give immediate recoil impulse forward along launch direction
    const st = stateRef.current;
    st.vx = Math.cos(launchAngle) * p.launchSpeed * 0.35;
    st.vy = Math.sin(launchAngle) * p.launchSpeed * 0.35;
    setLaunching(true);
    spawnParticles(launchAngle);

    window.setTimeout(() => {
      setLaunching(false);
      p.onSend?.();
    }, Math.min(260, Math.max(90, p.flight)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const st = stateRef.current;
    st.dragging = true;
    st.startX = e.clientX;
    st.startY = e.clientY;
    st.moved = false;
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = stateRef.current;
    if (!st.dragging) return;
    let dx = axis === "y" ? 0 : e.clientX - st.startX;
    let dy = axis === "x" ? 0 : e.clientY - st.startY;
    const rawDist = Math.hypot(dx, dy);
    if (rawDist > 6) st.moved = true;

    // Rubber resistance clamp at maxPull
    if (rawDist > maxPull) {
      const k = maxPull / rawDist;
      dx *= k;
      dy *= k;
    }

    st.px = dx;
    st.py = dy;
    setPull({ x: dx, y: dy });
    setArmed(Math.hypot(dx, dy) >= armAt);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = stateRef.current;
    if (!st.dragging) return;
    st.dragging = false;
    setDragging(false);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    const dist = Math.hypot(st.px, st.py);
    if (dist >= armAt) {
      setArmed(false);
      triggerLaunch(st.px, st.py);
    } else if (!st.moved && tapSends) {
      setArmed(false);
      triggerLaunch(0, 40);
    } else {
      setArmed(false);
    }
  };

  const wellSize = size + 16;

  const overlayCanvas =
    typeof document !== "undefined"
      ? createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[9980] h-screen w-screen"
          />,
          document.body
        )
      : null;

  return (
    <div className={cn("inline-flex flex-col items-center gap-3 select-none", className)}>
      {overlayCanvas}

      <div
        ref={hostRef}
        className="relative grid place-items-center rounded-full border-2 border-[#0B0B09] shadow-[4px_4px_0px_#0B0B09] transition-transform"
        style={{
          width: `${wellSize}px`,
          height: `${wellSize}px`,
          backgroundColor: wellColor,
        }}
      >
        <button
          ref={padBtnRef}
          type="button"
          disabled={disabled}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label={label}
          data-cursor-label={armed ? "Release" : "Sling"}
          className={cn(
            "cursor-target relative z-10 grid place-items-center rounded-full border-2 border-[#0B0B09] touch-none focus:outline-none",
            dragging ? "cursor-grabbing" : "cursor-grab",
            disabled && "cursor-not-allowed opacity-50"
          )}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: armed ? "#FF5A1F" : padColor,
            color: armed ? "#0B0B09" : iconColor,
            transform: `translate3d(${pull.x.toFixed(1)}px, ${pull.y.toFixed(1)}px, 0) scale(${
              launching ? 0.88 : dragging ? 1.06 : 1
            })`,
            transition: dragging ? "none" : "background-color 150ms ease",
          }}
        >
          {/* Sleek launch arrow rotated subtly opposite pull vector */}
          <svg
            width={Math.round(size * 0.44)}
            height={Math.round(size * 0.44)}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth * 0.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transform:
                Math.hypot(pull.x, pull.y) > 8
                  ? `rotate(${((Math.atan2(-pull.y, -pull.x) * 180) / Math.PI + 90).toFixed(
                      1
                    )}deg)`
                  : "rotate(180deg)",
              transition: dragging ? "none" : "transform 220ms ease",
            }}
          >
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
          </svg>
        </button>
      </div>

      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#4A473F]">
        {armed ? "Release to jump to Apply" : label}
      </span>
    </div>
  );
}
