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
  targetSelector = ".cursor-target, a, button, [role='button'], [role='option']",
}: TargetCursorProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [lockedTarget, setLockedTarget] = useState(false);
  const [labelText, setLabelText] = useState<string>("");
  const [pressed, setPressed] = useState(false);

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

      // Update target rectangle live if hovering an element
      if (activeTargetEl && document.contains(activeTargetEl)) {
        const rect = activeTargetEl.getBoundingClientRect();
        const pad = p.padding;
        let px = rect.left + rect.width * 0.5;
        let py = rect.top + rect.height * 0.5;

        if (p.parallaxOn) {
          px += Math.max(-8, Math.min(8, (pos.tx - px) * 0.08));
          py += Math.max(-8, Math.min(8, (pos.ty - py) * 0.08));
        }

        pos.tw = rect.width + pad * 2;
        pos.th = rect.height + pad * 2;
        if (p.matchRadius) {
          const br = parseFloat(getComputedStyle(activeTargetEl).borderRadius || "0");
          pos.tr = Number.isNaN(br) ? 0 : Math.min(18, br > 0 ? br + pad * 0.5 : 0);
        } else {
          pos.tr = 0;
        }

        const ease = 1 - Math.exp((-dt * 12) / Math.max(0.08, p.hoverDuration * 2.5));
        pos.x += (px - pos.x) * ease;
        pos.y += (py - pos.y) * ease;
        pos.w += (pos.tw - pos.w) * ease;
        pos.h += (pos.th - pos.h) * ease;
        pos.r += (pos.tr - pos.r) * ease;
        // Snap brackets square to target corners cleanly
        const nearestRight = Math.round(pos.angle / 90) * 90;
        pos.angle += (nearestRight - pos.angle) * ease;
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

      if (boxRef.current) {
        boxRef.current.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(
          1
        )}px, 0) translate(-50%, -50%)`;
        boxRef.current.style.width = `${pos.w.toFixed(1)}px`;
        boxRef.current.style.height = `${pos.h.toFixed(1)}px`;
      }
      if (rotRef.current) {
        rotRef.current.style.transform = `rotate(${pos.angle.toFixed(1)}deg)`;
        rotRef.current.style.borderRadius = `${pos.r.toFixed(1)}px`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.tx.toFixed(1)}px, ${pos.ty.toFixed(
          1
        )}px, 0) translate(-50%, -50%) scale(${pressed ? 1.8 : 1})`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${pos.tx.toFixed(
          1
        )}px, ${(pos.ty + 22).toFixed(1)}px, 0) translate(-50%, 0)`;
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    const onMove = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (pos.x < -50) {
        pos.x = e.clientX;
        pos.y = e.clientY;
      }
      setVisible(true);

      const el = e.target instanceof HTMLElement ? e.target : null;
      const target = el?.closest(targetSelector) as HTMLElement | null;
      if (target) {
        activeTargetEl = target;
        setLockedTarget(true);
        const lbl =
          target.dataset.cursorLabel || target.dataset.cursor || "";
        setLabelText(lbl);
      } else {
        activeTargetEl = null;
        setLockedTarget(false);
        setLabelText("");
      }
    };

    const onDown = () => {
      if (!propsRef.current.clickEffect) return;
      setPressed(true);
    };
    const onUp = () => setPressed(false);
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
      <div
        ref={boxRef}
        className="fixed left-0 top-0"
        style={{
          transform: pressed ? "scale(0.86)" : "scale(1)",
        }}
      >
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
