import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import OptionWheel from "@/components/interactive/OptionWheel";
import { Button } from "@/components/ui/button";
import type { Module } from "@/types";
import { cn } from "@/utils/cn";

/**
 * Hairline top scroll progress bar synced with document scroll depth.
 */
export function ScrollProgressRail({
  chapters,
}: {
  chapters: Array<{ id: string; code: string; label: string }>;
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0);
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2.5px] bg-transparent"
    >
      <div
        className="h-full origin-left bg-gradient-to-r from-[#FF5A1F] via-[#FF5A1F] to-[#5f8bff] transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/**
 * Scroll-linked chapter wrapper that smoothly interpolates entrance
 * scale, vertical lift, and opacity as sections enter the viewport.
 */
export function ScrollChapter({
  id,
  theme = "light",
  className,
  children,
}: {
  id?: string;
  theme?: "dark" | "light";
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setEntered(true);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -20px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      data-glow-theme={theme}
      className={cn(
        "transition-[opacity,transform] duration-700 ease-out will-change-[opacity,transform]",
        entered ? "translate-y-0 opacity-100 scale-100" : "translate-y-7 opacity-0 scale-[0.985]",
        className
      )}
    >
      {children}
    </section>
  );
}

/**
 * Smooth continuous horizontal marquee band bridging sections seamlessly.
 */
export function ScrollKineticBridge({
  text = "LEARN INTERNALS · BUILD WEEKLY · DEPLOY REAL SYSTEMS",
  dark = false,
}: {
  text?: string;
  dark?: boolean;
}) {
  const items = text
    .split("·")
    .map((s) => s.trim())
    .filter(Boolean);

  const repeated = [...items, ...items];

  return (
    <div
      data-glow-theme={dark ? "dark" : "light"}
      className={cn(
        "overflow-hidden border-y py-5 sm:py-6",
        dark
          ? "border-[#F7F2E8]/15 bg-[#0B0B09] text-[#F7F2E8]/60"
          : "border-[#0B0B09]/15 bg-[#F3EFE2] text-[#0B0B09]/55"
      )}
      aria-hidden="true"
    >
      <div className="animate-marquee flex w-max items-center font-mono text-xs font-bold uppercase tracking-[0.22em] sm:text-sm">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center">
            {repeated.map((phrase, idx) => (
              <React.Fragment key={`${dup}-${idx}`}>
                <span className="px-6 sm:px-8">{phrase}</span>
                <span className="text-[#FF5A1F]">/</span>
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const ETHOS_PILLARS = [
  {
    num: "01",
    tag: "FOUNDATIONS FIRST",
    title: "Understand internals before abstractions",
    summary:
      "Learn how embeddings, gradient optimization, tool-calling protocols, and context retrieval actually work before wrapping them in frameworks.",
    metricLabel: "Theory Cadence",
    metricValue: "1 hr / week",
    artifacts: ["Linear algebra intuition", "Vector search mechanics", "Prompt & eval traces"],
  },
  {
    num: "02",
    tag: "BUILD WEEKLY",
    title: "Every phase ships working software",
    summary:
      "No passive video binging. Every phase concludes with a concrete GitHub deliverable tested and reviewed line-by-line by NeuraCET mentors.",
    metricLabel: "Hands-on Studio",
    metricValue: "2 hrs / week",
    artifacts: ["FastAPI inference endpoints", "Hybrid RAG pipeline", "MCP tool servers"],
  },
  {
    num: "03",
    tag: "PRODUCTION RIGOR",
    title: "Evaluate, containerize, and defend",
    summary:
      "Spend the final four weeks building an independent capstone project — complete with automated eval suites, Docker deployment, and Demo Day.",
    metricLabel: "Capstone Sprint",
    metricValue: "Weeks 17–20",
    artifacts: ["Golden test datasets", "Dockerized backend", "Live Demo Day defense"],
  },
];

/**
 * Interactive 2-column pillar showcase usable via desktop hover or mobile tap.
 */
export function ReactivePillarExplorer() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = ETHOS_PILLARS[activeIdx];

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="divide-y divide-[#F7F2E8]/15 border-y border-[#F7F2E8]/15 lg:col-span-6">
        {ETHOS_PILLARS.map((item, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={item.num}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              className={cn(
                "group flex w-full items-start justify-between gap-4 py-6 text-left transition-colors sm:py-7",
                active ? "text-[#F7F2E8]" : "text-[#F7F2E8]/55 hover:text-[#F7F2E8]/85"
              )}
            >
              <div className="flex items-baseline gap-4 sm:gap-6">
                <span
                  className={cn(
                    "font-mono text-xs font-bold transition-colors",
                    active ? "text-[#FF5A1F]" : "text-[#F7F2E8]/40"
                  )}
                >
                  {item.num}
                </span>
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FF5A1F]">
                    {item.tag}
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                    {item.title}
                  </h3>
                </div>
              </div>
              <ArrowRight
                className={cn(
                  "mt-2 h-5 w-5 shrink-0 transition-transform duration-200",
                  active ? "translate-x-0 text-[#FF5A1F]" : "-translate-x-1 opacity-30"
                )}
              />
            </button>
          );
        })}
      </div>

      <div className="border-2 border-[#F7F2E8]/25 bg-[#121210] p-6 shadow-[8px_8px_0px_#FF5A1F] sm:p-9 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-[#F7F2E8]/15 pb-4 font-mono text-xs font-bold uppercase tracking-wider">
          <span className="text-[#FF5A1F]">
            {current.num} · {current.tag}
          </span>
          <span className="text-[#F7F2E8]/70">{current.metricValue}</span>
        </div>

        <h4 className="mt-6 font-display text-2xl font-extrabold leading-snug text-[#F7F2E8] sm:text-3xl">
          {current.title}
        </h4>

        <p className="mt-4 text-base leading-relaxed text-[#F7F2E8]/75">
          {current.summary}
        </p>

        <div className="mt-8 border-t border-[#F7F2E8]/15 pt-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F7F2E8]/55">
            {current.metricLabel} Outputs
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {current.artifacts.map((art) => (
              <span
                key={art}
                className="border border-[#F7F2E8]/25 bg-[#1C1D1A] px-3 py-1.5 font-mono text-xs text-[#F7F2E8]"
              >
                {art}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface CurriculumPhaseItem {
  idx: string;
  title: string;
  weeks: string;
  desc: string;
  module: Module;
}

/**
 * Scroll-driven 8-phase scrollytelling showcase:
 * Scrolling down through this chapter naturally advances from Phase 01 (Engineering foundations)
 * through Phase 08 (System design), updating both the left curved OptionWheel and
 * the right phase explanation cleanly. Also supports direct click/drag jumps.
 */
export function InteractiveCurriculumStage({
  phases,
  onInspectModule,
  onOpenExplorer,
  dark = false,
}: {
  phases: CurriculumPhaseItem[];
  onInspectModule: (mod: Module) => void;
  onOpenExplorer?: () => void;
  dark?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [wheelFontSize, setWheelFontSize] = useState(2.15);
  const [wheelInset, setWheelInset] = useState(32);

  useEffect(() => {
    const syncSize = () => {
      if (window.innerWidth < 640) {
        setWheelFontSize(1.32);
        setWheelInset(10);
      } else {
        setWheelFontSize(2.15);
        setWheelInset(32);
      }
    };
    syncSize();
    window.addEventListener("resize", syncSize);
    return () => window.removeEventListener("resize", syncSize);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = stageRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const passed = Math.max(0, -rect.top);
        const p = Math.min(1, Math.max(0, passed / scrollable));
        setScrollProgress(p);
        const idx = Math.min(phases.length - 1, Math.floor(p * phases.length * 0.999));
        setSelectedIdx(idx);
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [phases.length]);

  const jumpToPhase = (idx: number) => {
    setSelectedIdx(idx);
    const el = stageRef.current;
    if (!el) return;
    const topAbs = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetP = phases.length > 1 ? (idx + 0.15) / phases.length : 0;
    window.scrollTo({
      top: topAbs + targetP * scrollable,
      behavior: "smooth",
    });
  };

  const active = phases[selectedIdx] ?? phases[0];
  const wheelLabels = phases.map((p) => `${p.idx} ${p.title}`);

  return (
    <div ref={stageRef} className="relative min-h-[300vh] sm:min-h-[340vh]">
      <div className="sticky top-[58px] flex min-h-[calc(100svh-58px)] flex-col justify-center py-6 sm:py-10">
        {/* Scroll Progress Strip across all 8 phases */}
        <div
          className={cn(
            "mb-6 flex items-center justify-between gap-4 border-b pb-3 font-mono text-[11px] font-bold uppercase tracking-wider",
            dark
              ? "border-[#F7F2E8]/20 text-[#F7F2E8]/70"
              : "border-[#0B0B09]/15 text-[#68645A]"
          )}
        >
          <span>
            Scroll-Synced · {active.idx} / 0{phases.length}
          </span>
          <div
            className={cn(
              "hidden h-1 flex-1 sm:block",
              dark ? "bg-[#F7F2E8]/15" : "bg-[#0B0B09]/10"
            )}
          >
            <div
              className="h-full bg-[#FF5A1F] transition-[width] duration-150"
              style={{ width: `${Math.max(12.5, scrollProgress * 100)}%` }}
            />
          </div>
          <a
            href="#capstone-summary"
            className={cn(
              "cursor-target inline-flex items-center gap-1",
              dark ? "hover:text-[#FF9FFC]" : "hover:text-[#B23C0C]"
            )}
            data-cursor-label="Skip"
          >
            Skip to Capstone <ArrowDown className="h-3 w-3" />
          </a>
        </div>

        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-14">
          {/* Left: Curved OptionWheel Driven Live by Scroll */}
          <div
            className={cn(
              "h-[175px] border-b sm:h-[360px] lg:col-span-5 lg:border-b-0",
              dark ? "border-[#F7F2E8]/20" : "border-[#0B0B09]/15"
            )}
          >
            <OptionWheel
              items={wheelLabels}
              defaultSelected={0}
              selectedIndex={selectedIdx}
              textColor={dark ? "#8E8A99" : "#9A9486"}
              activeColor={dark ? "#FFFFFF" : "#0B0B09"}
              side="left"
              fontSize={wheelFontSize}
              spacing={1.38}
              curve={1}
              tilt={6}
              blur={1.7}
              fade={0.28}
              smoothing={200}
              inset={wheelInset}
              loop={false}
              draggable
              soundUrl="/assets/sounds/click-soft.mp3"
              soundVolume={0.4}
              onChange={(idx) => jumpToPhase(idx)}
              className="h-full w-full"
            />
          </div>

          {/* Right: Live-Transitioned Phase Explanation */}
          <div
            key={active.idx}
            className={cn(
              "flex flex-col justify-between pt-2 lg:col-span-7 lg:border-l lg:pl-12 lg:pt-0",
              dark ? "lg:border-[#F7F2E8]/20" : "lg:border-[#0B0B09]/15"
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-4 font-mono text-xs font-bold uppercase tracking-widest">
                <span className={dark ? "text-[#FF9FFC]" : "text-[#B23C0C]"}>
                  Phase {active.idx}
                </span>
                <span className={dark ? "text-[#F7F2E8]/65" : "text-[#68645A]"}>
                  {active.weeks}
                </span>
              </div>

              <h3
                className={cn(
                  "mt-3 font-display text-2xl font-extrabold tracking-tight sm:mt-4 sm:text-4xl",
                  dark ? "text-[#F7F2E8]" : "text-[#0B0B09]"
                )}
              >
                {active.title}
              </h3>

              <p
                className={cn(
                  "mt-3 max-w-xl text-base leading-relaxed sm:text-lg",
                  dark ? "text-[#F7F2E8]/85" : "text-[#4A473F]"
                )}
              >
                {active.desc}
              </p>

              <p
                className={cn(
                  "mt-2.5 max-w-xl text-xs leading-relaxed sm:text-sm",
                  dark ? "text-[#F7F2E8]/65" : "text-[#68645A]"
                )}
              >
                {active.module.objective}
              </p>

              <p
                className={cn(
                  "mt-4 font-mono text-[11px] leading-relaxed sm:text-xs",
                  dark ? "text-[#F7F2E8]/70" : "text-[#68645A]"
                )}
              >
                {active.module.technologies.slice(0, 5).join(" · ")}
              </p>

              <div
                className={cn(
                  "mt-5 border-l-2 pl-4",
                  dark ? "border-[#FF9FFC]" : "border-[#FF5A1F]"
                )}
              >
                <span
                  className={cn(
                    "block font-mono text-[10px] font-bold uppercase tracking-widest",
                    dark ? "text-[#F7F2E8]/60" : "text-[#68645A]"
                  )}
                >
                  Weekly Deliverable
                </span>
                <span
                  className={cn(
                    "mt-1 block text-sm font-semibold",
                    dark ? "text-[#F7F2E8]" : "text-[#0B0B09]"
                  )}
                >
                  {active.module.deliverable}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Button
                variant="primary"
                size="sm"
                className={cn(
                  "cursor-target",
                  dark && "border-[#F7F2E8] shadow-[3px_3px_0px_#F7F2E8]"
                )}
                data-cursor-label="Inspect"
                onClick={() => onInspectModule(active.module)}
              >
                Inspect week syllabus
                <ArrowRight className="h-4 w-4" />
              </Button>
              {onOpenExplorer && (
                <button
                  type="button"
                  data-cursor-label="Open"
                  onClick={onOpenExplorer}
                  className={cn(
                    "cursor-target font-mono text-xs font-bold uppercase tracking-wider underline decoration-[#FF5A1F] decoration-2 underline-offset-4",
                    dark
                      ? "text-[#F7F2E8] hover:text-[#FF9FFC]"
                      : "text-[#0B0B09] hover:text-[#B23C0C]"
                  )}
                >
                  Full 16-Week Explorer →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
