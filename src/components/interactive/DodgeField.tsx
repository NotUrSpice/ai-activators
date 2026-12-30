import React, { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface DodgeFieldRenderState {
  dodges: number;
  gave: boolean;
  caught: boolean;
  distance: number;
  reset: () => void;
}

export interface DodgeFieldProps {
  inkColor?: string;
  contrastColor?: string;
  fieldHeight?: number;
  reach?: number;
  radius?: number;
  falloff?: number;
  fleeDuration?: number;
  returnDuration?: number;
  returnBounce?: number;
  axis?: "both" | "x" | "y";
  wall?: "clamp" | "wrap" | "bounce";
  patience?: number;
  disabled?: boolean;
  onCatch?: () => void;
  onDodge?: (dodges: number) => void;
  onReset?: () => void;
  children?: React.ReactNode | ((state: DodgeFieldRenderState) => React.ReactNode);
  className?: string;
}

export default function DodgeField({
  inkColor = "#f5f5f5",
  contrastColor = "#18181b",
  fieldHeight = 220,
  reach = 72,
  radius = 120,
  falloff = 2,
  fleeDuration = 130,
  returnDuration = 620,
  returnBounce = 0.1,
  axis = "both",
  wall = "clamp",
  patience = 4,
  disabled = false,
  onCatch,
  onDodge,
  onReset,
  children,
  className,
}: DodgeFieldProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [phase, setPhase] = useState<"idle" | "flee" | "return">("idle");
  const [dodges, setDodges] = useState(0);
  const [gave, setGave] = useState(false);
  const [caught, setCaught] = useState(false);
  const [distance, setDistance] = useState(999);

  const offsetRef = useRef({ x: 0, y: 0 });
  const dodgesRef = useRef(0);
  const lastDodgeAtRef = useRef(0);
  const returnTimerRef = useRef<number | null>(null);

  const reset = useCallback(() => {
    if (returnTimerRef.current) window.clearTimeout(returnTimerRef.current);
    offsetRef.current = { x: 0, y: 0 };
    dodgesRef.current = 0;
    lastDodgeAtRef.current = 0;
    setOffset({ x: 0, y: 0 });
    setPhase("return");
    setDodges(0);
    setGave(false);
    setCaught(false);
    setDistance(999);
    onReset?.();
  }, [onReset]);

  useEffect(() => {
    return () => {
      if (returnTimerRef.current) window.clearTimeout(returnTimerRef.current);
    };
  }, []);

  const applyBounds = useCallback(
    (nx: number, ny: number): { x: number; y: number } => {
      const field = fieldRef.current;
      const target = targetRef.current;
      if (!field || !target) return { x: nx, y: ny };

      const maxX = Math.max(24, (field.clientWidth - target.offsetWidth) * 0.5 - 16);
      const maxY = Math.max(18, (field.clientHeight - target.offsetHeight) * 0.5 - 16);

      if (wall === "wrap") {
        const wx = nx > maxX ? -maxX : nx < -maxX ? maxX : nx;
        const wy = ny > maxY ? -maxY : ny < -maxY ? maxY : ny;
        return { x: wx, y: wy };
      }

      if (wall === "bounce") {
        let bx = nx;
        let by = ny;
        if (bx > maxX) bx = maxX - (bx - maxX) * 0.7;
        else if (bx < -maxX) bx = -maxX - (bx + maxX) * 0.7;
        if (by > maxY) by = maxY - (by - maxY) * 0.7;
        else if (by < -maxY) by = -maxY - (by + maxY) * 0.7;
        return {
          x: Math.max(-maxX, Math.min(maxX, bx)),
          y: Math.max(-maxY, Math.min(maxY, by)),
        };
      }

      return {
        x: Math.max(-maxX, Math.min(maxX, nx)),
        y: Math.max(-maxY, Math.min(maxY, ny)),
      };
    },
    [wall]
  );

  const scheduleReturn = useCallback(() => {
    if (returnTimerRef.current) window.clearTimeout(returnTimerRef.current);
    returnTimerRef.current = window.setTimeout(() => {
      offsetRef.current = { x: 0, y: 0 };
      setPhase("return");
      setOffset({ x: 0, y: 0 });
    }, 480);
  }, []);

  const performFlee = useCallback(
    (clientX: number, clientY: number) => {
      if (disabled || gave || caught) return;
      const field = fieldRef.current;
      const target = targetRef.current;
      if (!field || !target) return;

      const fRect = field.getBoundingClientRect();
      const centerX = fRect.left + fRect.width * 0.5 + offsetRef.current.x;
      const centerY = fRect.top + fRect.height * 0.5 + offsetRef.current.y;

      const dx = centerX - clientX;
      const dy = centerY - clientY;
      const dist = Math.hypot(dx, dy);
      setDistance(Math.round(dist));

      if (dist > radius) return;

      const now = performance.now();
      if (now - lastDodgeAtRef.current < Math.max(120, fleeDuration * 0.95)) {
        return;
      }
      lastDodgeAtRef.current = now;

      const nextDodges = dodgesRef.current + 1;
      dodgesRef.current = nextDodges;
      setDodges(nextDodges);
      onDodge?.(nextDodges);

      if (patience > 0 && nextDodges >= patience) {
        setGave(true);
        if (returnTimerRef.current) window.clearTimeout(returnTimerRef.current);
        offsetRef.current = { x: 0, y: 0 };
        setPhase("return");
        setOffset({ x: 0, y: 0 });
        return;
      }

      // Compute evasion vector away from pointer; if dead-center, pick energetic diagonal
      const normDist = Math.max(0, Math.min(1, 1 - dist / Math.max(1, radius)));
      const strength = Math.pow(normDist, Math.max(0.4, falloff));
      const step = Math.max(reach * 0.7, reach * (0.75 + strength * 0.65));

      let ux = dist > 1 ? dx / dist : Math.cos(nextDodges * 1.9);
      let uy = dist > 1 ? dy / dist : Math.sin(nextDodges * 1.9);

      // Slight perpendicular jitter so it doesn't pin itself directly against a corner wall
      const perpAngle = (nextDodges % 2 === 0 ? 1 : -1) * 0.38;
      const cosA = Math.cos(perpAngle);
      const sinA = Math.sin(perpAngle);
      const rx = ux * cosA - uy * sinA;
      const ry = ux * sinA + uy * cosA;
      ux = rx;
      uy = ry;

      let candidateX = offsetRef.current.x + (axis === "y" ? 0 : ux * step);
      let candidateY = offsetRef.current.y + (axis === "x" ? 0 : uy * step);
      let bounded = applyBounds(candidateX, candidateY);

      // If clamped too close to previous spot (corner trap), leap across opposite side
      if (
        Math.hypot(bounded.x - offsetRef.current.x, bounded.y - offsetRef.current.y) <
        reach * 0.38
      ) {
        candidateX = axis === "y" ? 0 : -Math.sign(offsetRef.current.x || 1) * reach * 1.25;
        candidateY = axis === "x" ? 0 : -Math.sign(offsetRef.current.y || 1) * reach * 0.9;
        bounded = applyBounds(candidateX, candidateY);
      }

      offsetRef.current = bounded;
      setPhase("flee");
      setOffset(bounded);
      scheduleReturn();
    },
    [
      disabled,
      gave,
      caught,
      radius,
      fleeDuration,
      patience,
      onDodge,
      falloff,
      reach,
      axis,
      applyBounds,
      scheduleReturn,
    ]
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    performFlee(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    setDistance(999);
    if (!caught) {
      scheduleReturn();
    }
  };

  const handleTargetClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (disabled) return;
    if (!gave && patience > 0) {
      // Touch users (or ultra-fast clicks) count as an evasion attempt until patience runs out
      performFlee(e.clientX, e.clientY);
      return;
    }
    setCaught(true);
    onCatch?.();
  };

  const bounceOvershoot = (1 + Math.max(0, Math.min(0.65, returnBounce)) * 3.2).toFixed(2);
  const transitionStyle =
    phase === "flee"
      ? `transform ${fleeDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`
      : `transform ${returnDuration}ms cubic-bezier(0.34, ${bounceOvershoot}, 0.64, 1)`;

  const renderState: DodgeFieldRenderState = {
    dodges,
    gave,
    caught,
    distance,
    reset,
  };

  const content =
    typeof children === "function" ? (
      children(renderState)
    ) : children ? (
      children
    ) : (
      <button
        type="button"
        className="border-2 border-[#0B0B09] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_#0B0B09]"
        style={{ backgroundColor: contrastColor, color: inkColor }}
      >
        {caught
          ? "Caught!"
          : gave
            ? "Okay, okay"
            : dodges > 0
              ? `Nope ×${dodges}`
              : "Catch me"}
      </button>
    );

  return (
    <div
      ref={fieldRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden border-2 border-[#0B0B09] select-none touch-manipulation",
        className
      )}
      style={{
        height: `${fieldHeight}px`,
        backgroundColor: contrastColor,
        color: inkColor,
        backgroundImage:
          "radial-gradient(circle, rgba(11, 11, 9, 0.14) 1.2px, transparent 1.2px)",
        backgroundSize: "18px 18px",
      }}
    >
      {/* Top status bar inside the dodge arena */}
      <div className="pointer-events-none absolute inset-x-3 top-2.5 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest opacity-65">
        <span>
          {caught
            ? "Signal Caught"
            : gave
              ? "Surrendered · Click Now"
              : "Dodge Arena Active"}
        </span>
        <span>
          {patience > 0
            ? `Dodges ${Math.min(dodges, patience)}/${patience}`
            : `Dodges ${dodges}`}
        </span>
      </div>

      {/* Evading target */}
      <div
        ref={targetRef}
        onClick={handleTargetClick}
        className="relative z-10 inline-flex"
        style={{
          transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
          transition: transitionStyle,
        }}
      >
        {content}
      </div>

      {/* Bottom corner reset action once caught */}
      {caught && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            reset();
          }}
          className="absolute bottom-2.5 right-3 border border-[#0B0B09]/40 bg-[#FBF9F3] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0B0B09] hover:border-[#0B0B09] hover:bg-[#FF5A1F]"
        >
          Play again
        </button>
      )}
    </div>
  );
}
