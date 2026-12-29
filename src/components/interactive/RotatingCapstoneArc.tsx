import { useEffect, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { INITIAL_PROJECTS } from "@/data/projects";
import type { Project } from "@/types";
import { cn } from "@/utils/cn";

/**
 * Rotating fan/arc of cohort showcase projects inspired by shravanpandala.dev's
 * continuous rotating footer arc. Pauses on hover and opens project details on click.
 */
export function RotatingCapstoneArc({
  onSelectProject,
}: {
  onSelectProject: (project: Project) => void;
}) {
  const [angle, setAngle] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setAngle((prev) => (prev + dt * 10) % 360);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [paused]);

  const items = INITIAL_PROJECTS.slice(0, 6);

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      className="relative overflow-hidden border-t border-[#F7F2E8]/15 bg-[#11110F] py-14 text-[#F7F2E8]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#FF5A1F]">
              Cohort Showcase Arc
            </div>
            <h3 className="mt-1 font-display text-2xl font-extrabold uppercase sm:text-3xl">
              Systems Built in the Pipeline
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 border border-[#F7F2E8]/30 bg-[#1B1B18] px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-[#F7F2E8] hover:border-[#FF5A1F]"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span>{paused ? "Resume Orbit" : "Pause Orbit"}</span>
          </button>
        </div>

        {/* Desktop Semi-Circular Rotating Fan */}
        <div className="relative hidden h-[300px] items-end justify-center overflow-hidden md:flex">
          <div className="relative h-[520px] w-[520px] translate-y-[265px]">
            {items.map((proj, idx) => {
              const cardAngle = (angle + idx * (360 / items.length)) % 360;
              const rad = (cardAngle * Math.PI) / 180;
              const radius = 250;
              const x = Math.sin(rad) * radius;
              const y = -Math.cos(rad) * radius;
              const isFront = Math.cos(rad) > 0.25;

              return (
                <button
                  key={proj.id}
                  type="button"
                  data-cursor="OPEN"
                  onClick={() => onSelectProject(proj)}
                  className={cn(
                    "absolute left-1/2 top-1/2 w-[210px] -translate-x-1/2 -translate-y-1/2 border-2 p-4 text-left transition-shadow",
                    isFront
                      ? "z-20 border-[#F7F2E8] bg-[#FBF9F3] text-[#0B0B09] shadow-[5px_5px_0px_#FF5A1F]"
                      : "z-10 border-[#F7F2E8]/35 bg-[#1B1B18] text-[#F7F2E8]/80 opacity-80"
                  )}
                  style={{
                    transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(
                      1
                    )}px, 0) rotate(${(Math.sin(rad) * 14).toFixed(1)}deg)`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={isFront ? "orange" : "graphite"} className="text-[9px]">
                      {proj.phaseTag}
                    </Badge>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </div>
                  <div className="mt-2.5 truncate font-display text-sm font-extrabold uppercase">
                    {proj.title}
                  </div>
                  <div className="mt-1 line-clamp-1 font-mono text-[10px] opacity-75">
                    {proj.techStack.slice(0, 3).join(" · ")}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Clean Horizontal Scroll Fallback */}
        <div className="flex gap-3 overflow-x-auto pb-2 md:hidden">
          {items.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => onSelectProject(proj)}
              className="w-60 shrink-0 border-2 border-[#F7F2E8] bg-[#FBF9F3] p-4 text-left text-[#0B0B09] shadow-[4px_4px_0px_#FF5A1F]"
            >
              <Badge variant="orange" className="text-[9px]">
                {proj.phaseTag}
              </Badge>
              <div className="mt-2 font-display text-base font-extrabold uppercase">
                {proj.title}
              </div>
              <div className="mt-1 line-clamp-1 font-mono text-[10px] text-[#4A473F]">
                {proj.techStack.slice(0, 3).join(" · ")}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
