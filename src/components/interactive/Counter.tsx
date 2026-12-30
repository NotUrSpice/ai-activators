import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface CounterProps {
  value: number;
  fontSize?: number;
  fontWeight?: number | string;
  direction?: "auto" | "up" | "down";
  duration?: number;
  bounce?: number;
  stagger?: number;
  fade?: number;
  gap?: number;
  decimals?: number;
  minDigits?: number;
  motionBlur?: boolean;
  intro?: boolean;
  tabular?: boolean;
  className?: string;
}

const DIGIT_STRIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function DigitColumn({
  digit,
  dir,
  duration,
  bounce,
  delaySec,
  motionBlur,
  cellHeight,
}: {
  digit: number;
  dir: "up" | "down";
  duration: number;
  bounce: number;
  delaySec: number;
  motionBlur: boolean;
  cellHeight: number;
}) {
  const [moving, setMoving] = useState(false);
  const prevDigitRef = useRef(digit);

  // Use a 3x repeated [0..9] strip so downward/upward transitions wrap smoothly without snapping backwards
  const repeated = [...DIGIT_STRIP, ...DIGIT_STRIP, ...DIGIT_STRIP];
  const baseIndex = 10 + digit;

  const [trackIdx, setTrackIdx] = useState(baseIndex);
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    const prev = prevDigitRef.current;
    if (prev === digit) return;
    prevDigitRef.current = digit;

    let targetIdx = 10 + digit;
    if (dir === "down" && digit > prev) {
      // Example: 0 -> 9 counting down rolls cleanly 10 -> 9 (upper block) before recentering
      targetIdx = digit;
    } else if (dir === "up" && digit < prev) {
      // Example: 9 -> 0 counting up rolls 19 -> 20 (lower block) before recentering
      targetIdx = 20 + digit;
    }

    setInstant(false);
    setMoving(true);
    setTrackIdx(targetIdx);

    const settleMs = (duration + delaySec) * 1000 + 40;
    const t = window.setTimeout(() => {
      setMoving(false);
      if (targetIdx !== 10 + digit) {
        setInstant(true);
        setTrackIdx(10 + digit);
      }
    }, settleMs);

    return () => window.clearTimeout(t);
  }, [digit, dir, duration, delaySec]);

  const overshoot = 1 + Math.max(0, Math.min(0.65, bounce * 1.45));
  const easing = `cubic-bezier(0.22, ${overshoot.toFixed(2)}, 0.36, 1)`;

  return (
    <span
      className="relative inline-block overflow-hidden align-top"
      style={{
        height: `${cellHeight}px`,
        lineHeight: `${cellHeight}px`,
      }}
    >
      <span
        className="flex flex-col will-change-transform"
        style={{
          transform: `translate3d(0, ${-trackIdx * cellHeight}px, 0)`,
          transition: instant
            ? "none"
            : `transform ${duration}s ${easing} ${delaySec}s, filter ${
                duration * 0.65
              }s ease`,
          filter: motionBlur && moving ? "blur(1.1px)" : "blur(0px)",
        }}
      >
        {repeated.map((n, idx) => (
          <span
            key={idx}
            className="block text-center select-none"
            style={{
              height: `${cellHeight}px`,
              lineHeight: `${cellHeight}px`,
            }}
          >
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function Counter({
  value,
  fontSize = 120,
  fontWeight = 600,
  direction = "auto",
  duration = 0.7,
  bounce = 0.2,
  stagger = 0.03,
  fade = 0.3,
  gap = 0,
  decimals = 0,
  minDigits = 1,
  motionBlur = true,
  intro = true,
  tabular = true,
  className,
}: CounterProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const [displayValue, setDisplayValue] = useState(intro ? 0 : value);
  const prevValueRef = useRef(intro ? 0 : value);
  const latestValueRef = useRef(value);
  latestValueRef.current = value;
  const [rollDir, setRollDir] = useState<"up" | "down">(
    direction === "down" ? "down" : "up"
  );

  useEffect(() => {
    if (!intro) {
      setDisplayValue(latestValueRef.current);
      return;
    }

    const el = wrapRef.current;
    if (!el) return;

    let entered = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entered) {
            entered = true;
            const liveVal = latestValueRef.current;
            prevValueRef.current = liveVal;
            setDisplayValue(liveVal);
            io.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [intro]);

  useEffect(() => {
    if (value === prevValueRef.current) return;
    if (direction === "auto") {
      setRollDir(value < prevValueRef.current ? "down" : "up");
    } else {
      setRollDir(direction);
    }
    prevValueRef.current = value;
    setDisplayValue(value);
  }, [value, direction]);

  const formatted = (() => {
    const fixed = Math.abs(displayValue).toFixed(decimals);
    const [intPart, decPart] = fixed.split(".");
    const paddedInt = intPart.padStart(minDigits, "0");
    const sign = displayValue < 0 ? "-" : "";
    return decPart !== undefined ? `${sign}${paddedInt}.${decPart}` : `${sign}${paddedInt}`;
  })();

  const cellHeight = Math.round(fontSize * 1.08);
  const maskPct = Math.round(Math.max(0, Math.min(0.45, fade)) * 100);
  const maskImage =
    fade > 0
      ? `linear-gradient(to bottom, transparent 0%, black ${maskPct}%, black ${
          100 - maskPct
        }%, transparent 100%)`
      : undefined;

  const chars = Array.from(formatted);
  const digitCount = chars.filter((c) => /\d/.test(c)).length;
  let seenDigit = 0;

  return (
    <span
      ref={wrapRef}
      className={cn(
        "inline-flex items-center leading-none",
        tabular && "tabular-nums",
        className
      )}
      style={{
        fontSize: `${fontSize}px`,
        fontWeight,
        gap: `${gap}px`,
        WebkitMaskImage: maskImage,
        maskImage,
      }}
      aria-label={formatted}
    >
      {chars.map((ch, idx) => {
        if (!/\d/.test(ch)) {
          return (
            <span
              key={`sep-${idx}`}
              style={{ height: `${cellHeight}px`, lineHeight: `${cellHeight}px` }}
            >
              {ch}
            </span>
          );
        }
        const delaySec = (digitCount - 1 - seenDigit) * stagger;
        seenDigit += 1;
        return (
          <DigitColumn
            key={`d-${idx}-${digitCount}`}
            digit={Number(ch)}
            dir={rollDir}
            duration={duration}
            bounce={bounce}
            delaySec={delaySec}
            motionBlur={motionBlur}
            cellHeight={cellHeight}
          />
        );
      })}
    </span>
  );
}
