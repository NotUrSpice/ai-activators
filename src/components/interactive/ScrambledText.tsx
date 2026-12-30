import React, { useEffect, useMemo, useRef } from "react";
import { cn } from "@/utils/cn";

export interface ScrambledTextProps {
  children: React.ReactNode;
  className?: string;
  effect?: "scramble" | "wave" | "blur";
  /** Cursor proximity radius in pixels. */
  radius?: number;
  /** Intensity multiplier for proximity & burst activation. */
  strength?: number;
  /** How long scrambled glyphs linger after cursor moves past (0..1+). */
  trail?: number;
  /** Recovery duration in seconds per character. */
  duration?: number;
  /** Scramble glyph flip frequency multiplier. */
  speed?: number;
  /** Characters sampled while scrambling. */
  scrambleChars?: string;
  /** Accent color applied while characters are scrambled. */
  scrambleColor?: string;
  /** Trigger an expanding scramble wave when clicked/tapped. */
  clickBurst?: boolean;
  /** Play a left-to-right decode sweep when entering viewport. */
  intro?: boolean;
}

interface CharEntry {
  el: HTMLSpanElement;
  orig: string;
  until: number;
  lastFlip: number;
}

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join("");
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractPlainText(props.children);
  }
  return "";
}

export default function ScrambledText({
  children,
  className,
  effect = "scramble",
  radius = 20,
  strength = 1,
  trail = 1.95,
  duration = 0.7,
  speed = 1,
  scrambleChars = ".:",
  scrambleColor = "#FF5A1F",
  clickBurst = true,
  intro = true,
}: ScrambledTextProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const charsRef = useRef<CharEntry[]>([]);
  const rafRef = useRef<number>(0);

  const propsRef = useRef({
    effect,
    radius,
    strength,
    trail,
    duration,
    speed,
    scrambleChars,
    scrambleColor,
    clickBurst,
    intro,
  });
  propsRef.current = {
    effect,
    radius,
    strength,
    trail,
    duration,
    speed,
    scrambleChars,
    scrambleColor,
    clickBurst,
    intro,
  };

  const plainLabel = useMemo(() => extractPlainText(children).trim(), [children]);

  // Recursively split string children into non-breaking word groups & per-char spans
  const renderTokenized = (node: React.ReactNode, keyPrefix = "st"): React.ReactNode => {
    if (typeof node === "string" || typeof node === "number") {
      const text = String(node);
      const segments = text.split(/(\s+)/);
      return segments.map((seg, sIdx) => {
        if (!seg) return null;
        if (/^\s+$/.test(seg)) {
          return (
            <React.Fragment key={`${keyPrefix}-sp-${sIdx}`}>{seg}</React.Fragment>
          );
        }
        return (
          <span key={`${keyPrefix}-w-${sIdx}`} className="inline-block whitespace-nowrap">
            {Array.from(seg).map((ch, cIdx) => (
              <span
                key={`${keyPrefix}-w-${sIdx}-c-${cIdx}`}
                data-scramble-orig={ch}
                aria-hidden="true"
                className="inline-block transition-[transform,filter] duration-150"
              >
                {ch}
              </span>
            ))}
          </span>
        );
      });
    }

    if (Array.isArray(node)) {
      return node.map((child, idx) => renderTokenized(child, `${keyPrefix}-${idx}`));
    }

    if (React.isValidElement(node)) {
      const el = node as React.ReactElement<{ children?: React.ReactNode }>;
      if (el.props && el.props.children !== undefined) {
        return React.cloneElement(
          el,
          { key: el.key ?? keyPrefix },
          renderTokenized(el.props.children, `${keyPrefix}-el`)
        );
      }
      return el;
    }

    return node;
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const spans = Array.from(
      root.querySelectorAll<HTMLSpanElement>("[data-scramble-orig]")
    );
    charsRef.current = spans.map((el) => ({
      el,
      orig: el.dataset.scrambleOrig ?? el.textContent ?? "",
      until: 0,
      lastFlip: 0,
    }));

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const glyphPool = Array.from(propsRef.current.scrambleChars || ".:");
    const flipIntervalMs = Math.max(24, 65 / Math.max(0.2, propsRef.current.speed));
    let running = false;

    const ensureLoop = () => {
      if (running) return;
      running = true;
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      const p = propsRef.current;
      const pool = Array.from(p.scrambleChars || ".:");
      const interval = Math.max(24, 65 / Math.max(0.2, p.speed));
      let anyActive = false;

      for (let i = 0; i < charsRef.current.length; i++) {
        const entry = charsRef.current[i];
        if (entry.until > now) {
          anyActive = true;
          if (now - entry.lastFlip >= interval) {
            entry.lastFlip = now;
            const randomChar = pool[Math.floor(Math.random() * pool.length)] ?? entry.orig;
            if (entry.el.textContent !== randomChar) {
              entry.el.textContent = randomChar;
            }
            if (p.scrambleColor && entry.el.style.color !== p.scrambleColor) {
              entry.el.style.color = p.scrambleColor;
            }
            if (p.effect === "wave") {
              entry.el.style.transform = `translateY(${((Math.random() - 0.5) * 4 * p.strength).toFixed(1)}px)`;
            } else if (p.effect === "blur") {
              entry.el.style.filter = `blur(${(1.2 * p.strength).toFixed(1)}px)`;
            }
          }
        } else {
          if (entry.el.textContent !== entry.orig) {
            entry.el.textContent = entry.orig;
          }
          if (entry.el.style.color) entry.el.style.color = "";
          if (entry.el.style.transform) entry.el.style.transform = "";
          if (entry.el.style.filter) entry.el.style.filter = "";
        }
      }

      if (anyActive) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        running = false;
        rafRef.current = 0;
      }
    };

    const triggerWave = (originX: number, originY: number, maxRad: number, burstPower = 1) => {
      const p = propsRef.current;
      const now = performance.now();
      const baseMs = Math.max(120, p.duration * 1000 * (0.55 + p.trail * 0.55)) * burstPower;

      for (let i = 0; i < charsRef.current.length; i++) {
        const entry = charsRef.current[i];
        const r = entry.el.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const dist = Math.hypot(cx - originX, cy - originY);

        if (dist <= maxRad) {
          const factor = (1 - dist / maxRad) * p.strength;
          const dur = baseMs * (0.45 + 0.55 * factor);
          entry.until = Math.max(entry.until, now + dur);
          if (entry.lastFlip === 0) {
            entry.lastFlip = now - flipIntervalMs;
          }
        }
      }
      ensureLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      const p = propsRef.current;
      const effRadius = Math.max(16, p.radius * (0.75 + p.trail * 0.45));
      triggerWave(e.clientX, e.clientY, effRadius, 0.72);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!propsRef.current.clickBurst) return;
      const r = root.getBoundingClientRect();
      const burstRad = Math.max(propsRef.current.radius * 3.2, Math.min(260, r.width * 0.65));
      triggerWave(e.clientX, e.clientY, burstRad, 1.15);
    };

    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerdown", onPointerDown, { passive: true });

    // Optional left-to-right decode sweep on viewport entry
    let io: IntersectionObserver | null = null;
    if (propsRef.current.intro && glyphPool.length > 0) {
      let playedIntro = false;
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((ent) => {
            if (ent.isIntersecting && !playedIntro) {
              playedIntro = true;
              const now = performance.now();
              const spanMs = Math.max(250, propsRef.current.duration * 900);
              const total = charsRef.current.length || 1;
              charsRef.current.forEach((entry, idx) => {
                const stagger = (idx / total) * spanMs * 0.6;
                entry.until = Math.max(entry.until, now + stagger + spanMs * 0.45);
              });
              ensureLoop();
              io?.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      io.observe(root);
    }

    return () => {
      io?.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerdown", onPointerDown);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      // Restore clean text on unmount
      charsRef.current.forEach((entry) => {
        entry.el.textContent = entry.orig;
        entry.el.style.color = "";
        entry.el.style.transform = "";
        entry.el.style.filter = "";
      });
    };
  }, [children]);

  return (
    <div
      ref={rootRef}
      aria-label={plainLabel || undefined}
      className={cn("select-text", className)}
    >
      {renderTokenized(children)}
    </div>
  );
}
