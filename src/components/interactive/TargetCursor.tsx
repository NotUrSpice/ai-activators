import { useEffect, useRef, useState } from "react";

export interface TargetCursorProps {
  spinDuration?: number;
  hoverDuration?: number;
  size?: number;
  cornerSize?: number;
  thickness?: number;
  padding?: number;
  dotSize?: number;
  cursorColor?: string;
  cursorColorOnTarget?: string;
  blendMode?: "difference" | "normal" | "exclusion";
  parallaxOn?: boolean;
  matchRadius?: boolean;
  showLabel?: boolean;
  clickEffect?: boolean;
  hideDefaultCursor?: boolean;
  targetSelector?: string;
}

export default function TargetCursor({
  spinDuration = 2,
  hoverDuration = 0.2,
  size = 36,
  cornerSize = 12,
  thickness = 3,
  padding = 6,
  dotSize = 4,
  cursorColor = "#ffffff",
  cursorColorOnTarget = "#ffffff",
  blendMode = "difference",
  parallaxOn = true,
  matchRadius = true,
  showLabel = true,
  clickEffect = true,
  hideDefaultCursor = true,
  targetSelector = ".cursor-target, a, button, [role='button']",
}: TargetCursorProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const pressedRef = useRef(false);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [lockedTarget, setLockedTarget] = useState(false);
  const [labelText, setLabelText] = useState<string>("");

  const propsRef = useRef({
    spinDuration,
    hoverDuration,
    size,
    padding,
    parallaxOn,
    matchRadius,
    showLabel,
    clickEffect,
  });
  propsRef.current = {
    spinDuration,
    hoverDuration,
    size,
    padding,
    parallaxOn,
    matchRadius,
    showLabel,
    clickEffect,
  };

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    setEnabled(true);

    let styleEl: HTMLStyleElement | null = null;
    if (hideDefaultCursor) {
      styleEl = document.createElement("style");
      styleEl.setAttribute("data-target-cursor", "true");
      styleEl.textContent = "* { cursor: none !important; }";
      document.head.appendChild(styleEl);
    }

    const pos = {
      x: -120,
      y: -120,
      tx: -120,
      ty: -120,
      w: size,
      h: size,
      tw: size,
      th: size,
      r: 0,
      tr: 0,
      angle: 0,
    };
    let activeTargetEl: HTMLElement | null = null;
    let rafId = 0;
    let lastNow = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      const p = propsRef.current;

      if (activeTargetEl && document.contains(activeTargetEl)) {
        const rect = activeTargetEl.getBoundingClientRect();
        const pad = p.padding;
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;

        pos.tw = rect.width + pad * 2;
        pos.th = rect.height + pad * 2;

        if (p.matchRadius) {
          const br = parseFloat(getComputedStyle(activeTargetEl).borderRadius || "0");
          pos.tr = Number.isNaN(br) ? 0 : Math.min(999, br > 0 ? br + pad * 0.5 : 0);
        } else {
          pos.tr = 0;
        }

        const ease = 1 - Math.exp((-dt * 14) / Math.max(0.08, p.hoverDuration * 2.2));
        pos.x += (cx - pos.x) * ease;
        pos.y += (cy - pos.y) * ease;
        pos.w += (pos.tw - pos.w) * ease;
        pos.h += (pos.th - pos.h) * ease;
        pos.r += (pos.tr - pos.r) * ease;

        // Always snap to multiples of 180deg (never 90deg!) so rectangular widths & heights stay upright
        const nearestHalfTurn = Math.round(pos.angle / 180) * 180;
        pos.angle += (nearestHalfTurn - pos.angle) * ease;
      } else {
        const ease = 1 - Math.exp(-dt * 24);
        pos.x += (pos.tx - pos.x) * ease;
        pos.y += (pos.ty - pos.y) * ease;
        pos.w += (p.size - pos.w) * ease;
        pos.h += (p.size - pos.h) * ease;
        pos.r += (0 - pos.r) * ease;
        if (p.spinDuration > 0) {
          pos.angle += (360 / p.spinDuration) * dt;
        }
      }

      const pressScale = pressedRef.current ? 0.9 : 1;

      if (boxRef.current) {
        boxRef.current.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(
          1
        )}px, 0) translate(-50%, -50%) scale(${pressScale})`;
        boxRef.current.style.width = `${pos.w.toFixed(1)}px`;
        boxRef.current.style.height = `${pos.h.toFixed(1)}px`;
      }
      if (rotRef.current) {
        rotRef.current.style.transform = `rotate(${pos.angle.toFixed(2)}deg)`;
        rotRef.current.style.borderRadius = `${pos.r.toFixed(1)}px`;
      }
      if (dotRef.current) {
        const dotParallaxX =
          activeTargetEl && p.parallaxOn
            ? Math.max(-5, Math.min(5, (pos.x - pos.tx) * 0.08))
            : 0;
        const dotParallaxY =
          activeTargetEl && p.parallaxOn
            ? Math.max(-5, Math.min(5, (pos.y - pos.ty) * 0.08))
            : 0;
        dotRef.current.style.transform = `translate3d(${(pos.tx + dotParallaxX).toFixed(
          1
        )}px, ${(pos.ty + dotParallaxY).toFixed(1)}px, 0) translate(-50%, -50%) scale(${
          pressedRef.current ? 1.7 : 1
        })`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${pos.tx.toFixed(
          1
        )}px, ${(pos.ty + 22).toFixed(1)}px, 0) translate(-50%, 0)`;
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    const resolveVisualTarget = (el: HTMLElement | null): HTMLElement | null => {
      if (!el) return null;
      const matched = el.closest(targetSelector) as HTMLElement | null;
      if (!matched) return null;
      // If an inline anchor wraps a single concrete button, lock onto the button's exact box
      if (matched.tagName === "A") {
        const innerBtn = matched.querySelector("button");
        if (innerBtn) return innerBtn;
      }
      return matched;
    };

    const onMove = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (pos.x < -50) {
        pos.x = e.clientX;
        pos.y = e.clientY;
      }
      setVisible(true);

      const el = e.target instanceof HTMLElement ? e.target : null;
      const target = resolveVisualTarget(el);
      if (target) {
        activeTargetEl = target;
        setLockedTarget(true);
        const labelCarrier = el?.closest("[data-cursor-label], [data-cursor]") as HTMLElement | null;
        const lbl =
          labelCarrier?.dataset.cursorLabel || labelCarrier?.dataset.cursor || "";
        setLabelText(lbl);
      } else {
        activeTargetEl = null;
        setLockedTarget(false);
        setLabelText("");
      }
    };

    const onDown = () => {
      if (!propsRef.current.clickEffect) return;
      pressedRef.current = true;
    };
    const onUp = () => {
      pressedRef.current = false;
    };
    const onLeave = () => {
      setVisible(false);
      activeTargetEl = null;
      setLockedTarget(false);
      setLabelText("");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      styleEl?.remove();
    };
  }, [hideDefaultCursor, targetSelector, size]);

  if (!enabled) return null;

  const activeColor = lockedTarget ? cursorColorOnTarget : cursorColor;
  const cornerStyle: React.CSSProperties = {
    width: `${cornerSize}px`,
    height: `${cornerSize}px`,
    borderColor: activeColor,
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
      style={{
        mixBlendMode: blendMode,
        opacity: visible ? 1 : 0,
        transition: "opacity 150ms ease",
      }}
    >
      {/* Rotating / snapping corner bracket frame */}
      <div ref={boxRef} className="fixed left-0 top-0 box-border">
        <div ref={rotRef} className="relative h-full w-full">
          <span
            className="absolute left-0 top-0"
            style={{
              ...cornerStyle,
              borderTopWidth: `${thickness}px`,
              borderLeftWidth: `${thickness}px`,
            }}
          />
          <span
            className="absolute right-0 top-0"
            style={{
              ...cornerStyle,
              borderTopWidth: `${thickness}px`,
              borderRightWidth: `${thickness}px`,
            }}
          />
          <span
            className="absolute bottom-0 left-0"
            style={{
              ...cornerStyle,
              borderBottomWidth: `${thickness}px`,
              borderLeftWidth: `${thickness}px`,
            }}
          />
          <span
            className="absolute bottom-0 right-0"
            style={{
              ...cornerStyle,
              borderBottomWidth: `${thickness}px`,
              borderRightWidth: `${thickness}px`,
            }}
          />
        </div>
      </div>

      {/* Center crisp target dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 rounded-full"
        style={{
          width: `${dotSize}px`,
          height: `${dotSize}px`,
          backgroundColor: activeColor,
        }}
      />

      {/* Optional micro target label */}
      {showLabel && labelText && (
        <div
          ref={labelRef}
          className="fixed left-0 top-0 whitespace-nowrap font-mono text-[10px] font-bold uppercase tracking-widest"
          style={{ color: activeColor }}
        >
          {labelText}
        </div>
      )}
    </div>
  );
}
