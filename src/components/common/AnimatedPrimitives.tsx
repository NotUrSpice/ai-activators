import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { INITIAL_MODULES } from "@/data/syllabus";
import type { Module } from "@/types";
import { cn } from "@/utils/cn";

/**
 * Scroll-triggered entrance reveal using IntersectionObserver.
 */
export function Reveal({
  children,
  delayMs = 0,
  className,
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-500 ease-out",
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
        className
      )}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

/**
 * Hero automated role/track cycling pill inspired by shravanpandala.dev.
 */
export function CyclingTrackPill({
  items = [
    "Applied AI",
    "RAG Systems",
    "LangGraph Agents",
    "FastAPI & Docker",
    "20-Week Build",
  ],
}: {
  items?: string[];
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [items.length]);

  return (
    <span className="inline-flex h-8 items-center overflow-hidden border border-[#F7F2E8] bg-[#FF5A1F] px-3 font-mono text-xs font-extrabold uppercase tracking-wider text-[#0B0B09]">
      <span
        key={items[index]}
        className="inline-block animate-[fadeSlideUp_260ms_ease-out]"
      >
        {items[index]}
      </span>
    </span>
  );
}

/**
 * Tilted dual-track typographic marquee (top row outlined stroke, bottom row solid cream)
 * inspired by shravanpandala.dev.
 */
export function TiltedDualMarquee({
  topText = "UNDERSTAND THE MODEL · BUILD EVERY WEEK · SHIP REAL SYSTEMS",
  bottomText = "PYTHON · PYTORCH · LLMS · RAG · LANGGRAPH · MCP · FASTAPI · DOCKER",
}: {
  topText?: string;
  bottomText?: string;
}) {
  return (
    <div
      className="relative my-2 overflow-hidden border-y-2 border-[#0B0B09] bg-[#0B0B09] py-5 text-[#F7F2E8]"
      aria-hidden="true"
    >
      <div className="-rotate-1 space-y-1.5">
        <div className="animate-marquee font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="whitespace-nowrap pr-8 text-transparent"
              style={{ WebkitTextStroke: "1.2px rgba(247, 242, 232, 0.72)" }}
            >
              {topText} ·
            </span>
          ))}
        </div>

        <div
          className="animate-marquee font-display text-2xl font-extrabold uppercase tracking-tight text-[#FF5A1F] sm:text-3xl"
          style={{ animationDirection: "reverse", animationDuration: "30s" }}
        >
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="whitespace-nowrap pr-8">
              {bottomText} ·
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Continuous rotating circular seal emblem inspired by shravanpandala.dev & NeuraCET.
 */
export function RotatingSeal({
  text = "BUILD · LEARN · SHIP · DEPLOY · ",
  size = 92,
}: {
  text?: string;
  size?: number;
}) {
  return (
    <div
      className="relative inline-grid shrink-0 place-items-center rounded-full border-2 border-[#F7F2E8]/40 bg-[#161613]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full animate-[spin_14s_linear_infinite]"
      >
        <defs>
          <path
            id="sealCirclePath"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text
          fill="#F7F2E8"
          fontSize="9.2"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
          letterSpacing="1.8"
        >
          <textPath href="#sealCirclePath">{text}</textPath>
        </text>
      </svg>
      <span className="absolute h-2.5 w-2.5 rounded-full bg-[#FF5A1F]" />
    </div>
  );
}

/**
 * Horizontal infinite tech arsenal strip.
 */
export function TechArsenalStrip() {
  const stack = [
    "Python",
    "Git & GitHub",
    "Pytest",
    "Scikit-learn",
    "PyTorch",
    "Hugging Face",
    "Sentence Transformers",
    "FAISS",
    "Chroma",
    "LangChain",
    "LangGraph",
    "Model Context Protocol",
    "LangSmith & RAGAS",
    "FastAPI",
    "Docker",
  ];

  return (
    <div className="overflow-hidden border-y border-[#0B0B09]/20 bg-[#FAF7EE] py-3">
      <div className="animate-marquee items-center gap-3">
        {[...stack, ...stack].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="mx-1.5 inline-flex shrink-0 items-center border border-[#0B0B09]/35 bg-[#F3EFE2] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B09]"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

interface PhaseDeckItem {
  phaseNumber: string;
  phaseTitle: string;
  weeksLabel: string;
  summary: string;
  deliverable: string;
  sampleModule: Module;
}

const PHASE_DECK: PhaseDeckItem[] = [
  {
    phaseNumber: "01",
    phaseTitle: "Engineering Foundations",
    weeksLabel: "Weeks 1–2",
    summary: "Python projects, Git/GitHub PRs, REST APIs, Pytest, and AI coding assistants.",
    deliverable: "Tested Python CLI & external API service",
    sampleModule: INITIAL_MODULES[0],
  },
  {
    phaseNumber: "02",
    phaseTitle: "Machine Learning",
    weeksLabel: "Weeks 3–4",
    summary: "Train & evaluate Scikit-learn predictors and build neural networks in PyTorch.",
    deliverable: "Trained predictive model & adapted pretrained net",
    sampleModule: INITIAL_MODULES[2],
  },
  {
    phaseNumber: "03",
    phaseTitle: "Large Language Models",
    weeksLabel: "Weeks 5–6",
    summary: "Transformer inference, structured JSON outputs, schema validation, and tool calls.",
    deliverable: "LLM application with validated external integration",
    sampleModule: INITIAL_MODULES[4],
  },
  {
    phaseNumber: "04",
    phaseTitle: "Retrieval (RAG)",
    weeksLabel: "Weeks 7–8",
    summary: "Document chunking, FAISS/Chroma vector search, hybrid retrieval, and reranking.",
    deliverable: "Evaluated document-grounded RAG assistant",
    sampleModule: INITIAL_MODULES[6],
  },
  {
    phaseNumber: "05",
    phaseTitle: "AI Agents & MCP",
    weeksLabel: "Weeks 9–11",
    summary: "Agent loops, stateful LangGraph orchestration, human approval, and MCP servers.",
    deliverable: "Stateful multi-step agent with MCP integration",
    sampleModule: INITIAL_MODULES[9],
  },
  {
    phaseNumber: "06",
    phaseTitle: "Evaluation",
    weeksLabel: "Week 12",
    summary: "Evaluation datasets, RAGAS retrieval metrics, trajectory tracing, and guardrails.",
    deliverable: "Baseline vs. improved evaluation benchmark report",
    sampleModule: INITIAL_MODULES[11],
  },
  {
    phaseNumber: "07",
    phaseTitle: "Production AI",
    weeksLabel: "Weeks 13–14",
    summary: "Async FastAPI backends, SQL persistence, Docker containers, CI/CD, and monitoring.",
    deliverable: "Containerised & externally deployed AI service",
    sampleModule: INITIAL_MODULES[12],
  },
  {
    phaseNumber: "08",
    phaseTitle: "System Design",
    weeksLabel: "Weeks 15–16",
    summary: "Architecture trade-offs, cost/latency budgeting, integration tests, and capstone prep.",
    deliverable: "Reviewed technical spec & integrated prototype",
    sampleModule: INITIAL_MODULES[14],
  },
];

/**
 * Draggable & clickable stacked 8-phase deck inspired by shravanpandala.dev's
 * stacked Software Projects card deck.
 */
export function InteractivePhaseDeck({
  onInspectModule,
}: {
  onInspectModule: (mod: Module) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartRef = useRef<number | null>(null);

  const cycleNext = () => setActiveIndex((prev) => (prev + 1) % PHASE_DECK.length);
  const cyclePrev = () =>
    setActiveIndex((prev) => (prev - 1 + PHASE_DECK.length) % PHASE_DECK.length);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow buttons inside card to work cleanly without capturing click as drag
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    setDragOffset(e.clientX - dragStartRef.current);
  };

  const onPointerUp = () => {
    if (dragStartRef.current === null) return;
    if (dragOffset < -55) cycleNext();
    else if (dragOffset > 55) cyclePrev();
    dragStartRef.current = null;
    setDragOffset(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#68645A]">
          <Layers className="h-3.5 w-3.5 text-[#FF5A1F]" />
          <span>Interactive Phase Deck ({activeIndex + 1} / {PHASE_DECK.length})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cyclePrev}
            aria-label="Previous phase card"
            className="grid h-8 w-8 place-items-center border border-[#0B0B09] bg-[#FBF9F3] hover:bg-[#FF5A1F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={cycleNext}
            aria-label="Next phase card"
            className="grid h-8 w-8 place-items-center border border-[#0B0B09] bg-[#FBF9F3] hover:bg-[#FF5A1F]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Stacked Deck Viewport */}
      <div className="relative h-64 select-none sm:h-60">
        {PHASE_DECK.map((item, idx) => {
          const offset = (idx - activeIndex + PHASE_DECK.length) % PHASE_DECK.length;
          if (offset > 3 && offset < PHASE_DECK.length - 1) return null;

          const isTop = offset === 0;
          const depth = Math.min(offset, 3);
          const rotateDeg = isTop
            ? dragOffset * 0.04
            : depth === 1
            ? 2.2
            : depth === 2
            ? -2
            : 3.2;
          const translateX = isTop ? dragOffset : depth * 10;
          const translateY = isTop ? Math.abs(dragOffset) * 0.04 : depth * 8;
          const scale = isTop ? 1 : 1 - depth * 0.04;

          return (
            <div
              key={item.phaseNumber}
              data-cursor={isTop ? "DRAG" : undefined}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? onPointerUp : undefined}
              onPointerCancel={isTop ? onPointerUp : undefined}
              className={cn(
                "absolute inset-0 flex flex-col justify-between border-2 border-[#0B0B09] p-5 transition-transform",
                isTop
                  ? "z-30 cursor-grab bg-[#FBF9F3] shadow-[6px_6px_0px_#FF5A1F] active:cursor-grabbing"
                  : depth === 1
                  ? "z-20 bg-[#E8E2D2]"
                  : "z-10 bg-[#D8E0D2]"
              )}
              style={{
                transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                transitionDuration: dragStartRef.current !== null && isTop ? "0ms" : "260ms",
                opacity: offset > 3 ? 0 : 1,
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="orange">Phase {item.phaseNumber}</Badge>
                  <span className="font-mono text-xs font-bold uppercase text-[#68645A]">
                    {item.weeksLabel}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-[#0B0B09]">
                  {item.phaseTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A473F]">{item.summary}</p>
              </div>

              <div className="flex items-center justify-between border-t border-[#0B0B09]/20 pt-3">
                <span className="truncate pr-3 font-mono text-[11px] font-bold text-[#0B0B09]">
                  Output: {item.deliverable}
                </span>
                <button
                  type="button"
                  onClick={() => onInspectModule(item.sampleModule)}
                  className="shrink-0 border border-[#0B0B09] bg-[#FF5A1F] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0B0B09] hover:bg-[#E64B12]"
                >
                  Inspect ↗
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
