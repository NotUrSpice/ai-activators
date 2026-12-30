import { useEffect, useRef, useState } from "react";
import GridDistortion from "@/components/interactive/GridDistortion";
import { cn } from "@/utils/cn";

/**
 * Exact geometric vector reconstruction of the AI Activators "Ai" logo mark,
 * supporting both compact header usage and an interactive physics-driven hero stage.
 */
export function AiLogoSvg({
  className,
  color = "#C93524",
  orbOffset = { x: 0, y: 0 },
  barExtend = 0,
  isActivated = false,
}: {
  className?: string;
  color?: string;
  orbOffset?: { x: number; y: number };
  barExtend?: number;
  isActivated?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 198 145"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("overflow-visible select-none", className)}
      aria-hidden="true"
    >
      {/* Upper diagonal spine of the "A" */}
      <path
        d="M52 16 H84 L117 75 H85 Z"
        fill={color}
        className="transition-transform duration-300 ease-out"
        style={{
          transform: isActivated ? "translate(-2px, -3px)" : "translate(0, 0)",
        }}
      />

      {/* Curved left leg + extended horizontal crossbar of the "A" */}
      <path
        d={`M16 127 C27 98 47 81 78 81 H${131 + barExtend} V86 H76 C59 86 48 99 42 127 Z`}
        fill={color}
        className="transition-all duration-200 ease-out"
      />

      {/* Lower-right diagonal leg of the "A" */}
      <path
        d="M88 86 H119 L142 127 H110 Z"
        fill={color}
        className="transition-transform duration-300 ease-out"
        style={{
          transform: isActivated ? "translate(2px, 2px)" : "translate(0, 0)",
        }}
      />

      {/* Crescent bowl stem of the "i" */}
      <path
        d="M138 64 C146 82 174 82 182 64 V104 C182 117.8 172.1 128 160 128 C147.9 128 138 117.8 138 104 Z"
        fill={color}
        className="transition-transform duration-300 ease-out"
        style={{
          transform: isActivated ? "translateY(2px)" : "translateY(0)",
        }}
      />

      {/* Magnetic floating orb ("i" dot) */}
      <g
        style={{
          transform: `translate3d(${orbOffset.x}px, ${orbOffset.y}px, 0) scale(${
            isActivated ? 1.12 : 1
          })`,
          transformOrigin: "160px 38px",
          transition: "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <circle cx="160" cy="38" r="22" fill={color} />
        {isActivated && (
          <circle
            cx="160"
            cy="38"
            r="28"
            stroke="#FF5A1F"
            strokeWidth="2"
            strokeDasharray="6 4"
            opacity="0.85"
          />
        )}
      </g>
    </svg>
  );
}

export function InteractiveAiLogoStage({
  onActivate,
}: {
  onActivate?: (count: number) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [activated, setActivated] = useState(false);
  const [activations, setActivations] = useState(0);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const handleClick = () => {
    const nextCount = activations + 1;
    setActivations(nextCount);
    setActivated(true);
    onActivate?.(nextCount);
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => {
      setActivated(false);
    }, 550);
  };

  return (
    <figure
      aria-label="Interactive AI Activators logo with WebGL grid distortion — drag or click to ripple"
      className="group relative mx-auto block w-full max-w-3xl border-2 border-[#0B0B09] bg-[#F7F7F7] text-[#0B0B09] shadow-[8px_8px_0px_#0B0B09] transition-shadow duration-200 hover:shadow-[10px_10px_0px_#FF5A1F]"
    >
      <div className="relative flex h-[240px] w-full cursor-grab items-center justify-center bg-[#F7F7F7] active:cursor-grabbing sm:h-[340px] lg:h-[400px]">
        <GridDistortion
          imageSrc="/ai-activators-logo.jpg"
          fit="contain"
          grid={15}
          radius={0.18}
          strength={0.15}
          relaxation={0.96}
          mode="drag"
          softness={0}
          chroma={0}
          idle={0.3}
          clickRipple
          intro
          onHoverChange={setHovered}
          onDistortClick={handleClick}
        />
      </div>

      <figcaption className="flex items-center justify-between border-t-2 border-[#0B0B09] bg-[#FBF9F3] px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A473F]">
        <span className="inline-flex items-center gap-2 text-[#0B0B09]">
          <span
            className={cn(
              "h-2 w-2 bg-[#FF5A1F] transition-transform",
              activated && "scale-150"
            )}
          />
          {activated ? "RIPPLE ACTIVE" : hovered ? "DRAG DISTORTING" : "AI ACTIVATORS · CET"}
        </span>
        <span>
          {activations >= 15
            ? `PULSES ${String(activations).padStart(2, "0")} · UNLOCKED`
            : activations > 0
              ? `PULSES ${String(activations).padStart(2, "0")} / 15`
              : "DRAG OR CLICK MARK"}
        </span>
      </figcaption>
    </figure>
  );
}
