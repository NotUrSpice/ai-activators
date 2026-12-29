import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface OptionWheelProps {
  items: string[];
  defaultSelected?: number;
  /** Controlled index override; when set, wheel smoothly eases to match it. */
  selectedIndex?: number;
  textColor?: string;
  activeColor?: string;
  side?: "left" | "right";
  /** Font size in rem (matches React Bits convention, e.g. 1.05 for rail or 2.4 for showcase). */
  fontSize?: number;
  /** Vertical spacing multiplier relative to fontSize. */
  spacing?: number;
  /** Horizontal curve bulge multiplier. */
  curve?: number;
  /** Subtle 3D perspective tilt angle per step in degrees. */
  tilt?: number;
  /** Blur multiplier (px) applied progressively away from active item. */
  blur?: number;
  /** Opacity falloff per item distance from active center. */
  fade?: number;
  /** Spring smoothing time factor in ms (higher = slower inertia). */
  smoothing?: number;
  /** Horizontal inset in px from container edge toward center. */
  inset?: number;
  loop?: boolean;
  draggable?: boolean;
  soundUrl?: string;
  soundVolume?: number;
  onChange?: (index: number, item: string) => void;
  className?: string;
}

export default function OptionWheel({
  items,
  defaultSelected = 0,
  selectedIndex,
  textColor = "#a6a6a6",
  activeColor = "#ffffff",
  side = "left",
  fontSize = 3,
  spacing = 1.4,
  curve = 1,
  tilt = 6,
  blur = 2,
  fade = 0.25,
  smoothing = 200,
  inset = 80,
  loop = false,
  draggable = true,
  soundUrl,
  soundVolume = 0.5,
  onChange,
  className,
}: OptionWheelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const clampIdx = (idx: number) => {
    if (items.length === 0) return 0;
    if (loop) return ((idx % items.length) + items.length) % items.length;
    return Math.max(0, Math.min(items.length - 1, idx));
  };

  const initialIdx = clampIdx(selectedIndex ?? defaultSelected);
  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const targetFloatRef = useRef(initialIdx);
  const currentFloatRef = useRef(initialIdx);
  const [renderPos, setRenderPos] = useState(initialIdx);
  const lastSoundIdxRef = useRef(initialIdx);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    if (!soundUrl) return;
    let cancelled = false;
    fetch(soundUrl)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((buf) => {
        if (!buf || cancelled) return;
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
        return audioCtxRef.current.decodeAudioData(buf);
      })
      .then((decoded) => {
        if (decoded && !cancelled) audioBufferRef.current = decoded;
      })
      .catch(() => {
        // Optional sound asset missing; synthesize soft UI tick cleanly if user interacts.
      });
    return () => {
      cancelled = true;
    };
  }, [soundUrl]);

  const playTick = () => {
    if (soundVolume <= 0) return;
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") void ctx.resume();

      if (audioBufferRef.current) {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = audioBufferRef.current;
        gain.gain.value = Math.min(1, Math.max(0, soundVolume));
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start();
      } else if (soundUrl) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(620, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + 0.025);
        gain.gain.setValueAtTime(Math.min(0.12, soundVolume * 0.14), ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.028);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.03);
      }
    } catch {
      // Ignore blocked audio contexts before user gesture
    }
  };

  // Sync with controlled prop
  useEffect(() => {
    if (selectedIndex === undefined) return;
    const clamped = clampIdx(selectedIndex);
    targetFloatRef.current = clamped;
    setActiveIdx(clamped);
    lastSoundIdxRef.current = clamped;
  }, [selectedIndex, items.length]);

  // Smooth spring animation loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const smoothSec = Math.max(0.04, smoothing / 1000);
      const factor = 1 - Math.exp((-6.5 * dt) / smoothSec);

      const diff = targetFloatRef.current - currentFloatRef.current;
      if (Math.abs(diff) > 0.0005) {
        currentFloatRef.current += diff * factor;
        setRenderPos(currentFloatRef.current);
      } else if (currentFloatRef.current !== targetFloatRef.current) {
        currentFloatRef.current = targetFloatRef.current;
        setRenderPos(targetFloatRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [smoothing]);

  const commitIndex = (nextIdx: number, notify = true) => {
    const clamped = clampIdx(nextIdx);
    targetFloatRef.current = clamped;
    setActiveIdx(clamped);
    if (clamped !== lastSoundIdxRef.current) {
      lastSoundIdxRef.current = clamped;
      playTick();
    }
    if (notify && items[clamped] !== undefined) {
      onChange?.(clamped, items[clamped]);
    }
  };

  // Dragging interaction
  const dragRef = useRef<{
    active: boolean;
    startY: number;
    startPos: number;
    moved: boolean;
  }>({ active: false, startY: 0, startPos: 0, moved: false });

  const stepPx = Math.max(24, fontSize * 16 * spacing);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    dragRef.current = {
      active: true,
      startY: e.clientY,
      startPos: targetFloatRef.current,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dy) > 4) dragRef.current.moved = true;

    const deltaItems = -dy / stepPx;
    let raw = dragRef.current.startPos + deltaItems;
    if (!loop) {
      raw = Math.max(-0.35, Math.min(items.length - 1 + 0.35, raw));
    }
    targetFloatRef.current = raw;

    const snapped = clampIdx(Math.round(raw));
    if (snapped !== lastSoundIdxRef.current) {
      lastSoundIdxRef.current = snapped;
      setActiveIdx(snapped);
      playTick();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    const snapped = clampIdx(Math.round(targetFloatRef.current));
    targetFloatRef.current = snapped;
    setActiveIdx(snapped);
    if (dragRef.current.moved && items[snapped] !== undefined) {
      onChange?.(snapped, items[snapped]);
    }
  };

  return (
    <div
      ref={containerRef}
      role="listbox"
      aria-label="Option selector wheel"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          commitIndex(activeIdx + 1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          commitIndex(activeIdx - 1);
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "relative select-none overflow-hidden focus:outline-none",
        draggable && "cursor-grab touch-none active:cursor-grabbing",
        className
      )}
    >
      <div className="relative h-full w-full" style={{ perspective: "900px" }}>
        {items.map((item, idx) => {
          let offset = idx - renderPos;
          if (loop && items.length > 0) {
            const half = items.length / 2;
            while (offset > half) offset -= items.length;
            while (offset < -half) offset += items.length;
          }

          const dist = Math.abs(offset);
          const yPx = offset * stepPx;
          // Arc curve toward edge
          const curveShift = curve * (dist * dist) * 9;
          const xBase = side === "right" ? -inset - curveShift : inset + curveShift;

          const opacity = Math.max(0.06, 1 - dist * fade);
          const blurPx = dist < 0.15 ? 0 : Math.min(8, dist * blur);
          const rotateX = Math.max(-48, Math.min(48, -offset * tilt));
          const scale = Math.max(0.76, 1 - dist * 0.06);
          const isCurrent = idx === activeIdx && dist < 0.55;

          return (
            <button
              key={`${idx}-${item}`}
              type="button"
              role="option"
              aria-selected={idx === activeIdx}
              onClick={() => {
                if (dragRef.current.moved) return;
                commitIndex(idx);
              }}
              className={cn(
                "cursor-target absolute top-1/2 whitespace-nowrap font-display font-extrabold tracking-tight transition-colors duration-150",
                side === "right" ? "right-0 text-right" : "left-0 text-left"
              )}
              style={{
                fontSize: `${fontSize}rem`,
                lineHeight: 1.05,
                color: isCurrent ? activeColor : textColor,
                opacity,
                filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
                transform: `translate3d(${xBase.toFixed(1)}px, calc(-50% + ${yPx.toFixed(
                  1
                )}px), 0) perspective(700px) rotateX(${rotateX.toFixed(1)}deg) scale(${scale.toFixed(
                  3
                )})`,
                pointerEvents: opacity < 0.12 ? "none" : "auto",
              }}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
