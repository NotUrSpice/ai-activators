import React, { useRef, useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { INITIAL_MODULES } from "@/data/syllabus";
import type { Module } from "@/types";
import { cn } from "@/utils/cn";

interface DeliverableCard {
  id: string;
  weekLabel: string;
  title: string;
  subtitle: string;
  bg: string;
  initialPos: { x: number; y: number; rot: number };
  module: Module;
}

const CARDS: DeliverableCard[] = [
  {
    id: "del-1",
    weekLabel: "W01–02",
    title: "API & Pytest CLI",
    subtitle: "Structured Python + external REST integration",
    bg: "bg-[#FBF9F3]",
    initialPos: { x: 24, y: 26, rot: -4 },
    module: INITIAL_MODULES[1],
  },
  {
    id: "del-2",
    weekLabel: "W03–04",
    title: "PyTorch Predictor",
    subtitle: "From-scratch gradient descent + transfer learning",
    bg: "bg-[#D8E0D2]",
    initialPos: { x: 235, y: 18, rot: 3 },
    module: INITIAL_MODULES[3],
  },
  {
    id: "del-3",
    weekLabel: "W07–08",
    title: "Grounded RAG App",
    subtitle: "FAISS/Chroma hybrid search + reranking",
    bg: "bg-[#B8C9D9]",
    initialPos: { x: 455, y: 34, rot: -2.5 },
    module: INITIAL_MODULES[6],
  },
  {
    id: "del-4",
    weekLabel: "W09–11",
    title: "LangGraph + MCP",
    subtitle: "Stateful tool-using agent + approval loops",
    bg: "bg-[#FF5A1F]",
    initialPos: { x: 120, y: 165, rot: 2.5 },
    module: INITIAL_MODULES[9],
  },
  {
    id: "del-5",
    weekLabel: "W13–14",
    title: "FastAPI + Docker",
    subtitle: "Containerised service with tracing & guardrails",
    bg: "bg-[#E6C96C]",
    initialPos: { x: 350, y: 158, rot: -3 },
    module: INITIAL_MODULES[13],
  },
];

/**
 * Free-drag staggered card cluster inspired by shravanpandala.dev's Design Projects board.
 * Users can grab, toss/rearrange cards, bring cards forward, or inspect the underlying syllabus module.
 */
export function DraggableDeliverablesBoard({
  onInspectModule,
}: {
  onInspectModule: (mod: Module) => void;
}) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number; rot: number }>>(
    () =>
      Object.fromEntries(CARDS.map((c) => [c.id, { ...c.initialPos }]))
  );
  const [zOrder, setZOrder] = useState<string[]>(CARDS.map((c) => c.id));
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const bringToFront = (id: string) => {
    setZOrder((prev) => [...prev.filter((item) => item !== id), id]);
  };

  const handlePointerDown = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    bringToFront(id);
    const pos = positions[id];
    dragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) d.moved = true;

    const board = boardRef.current;
    const maxX = board ? Math.max(20, board.clientWidth - 245) : 520;
    const maxY = board ? Math.max(20, board.clientHeight - 155) : 220;

    setPositions((prev) => ({
      ...prev,
      [d.id]: {
        ...prev[d.id],
        x: Math.max(8, Math.min(maxX, d.origX + dx)),
        y: Math.max(8, Math.min(maxY, d.origY + dy)),
      },
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const resetBoard = () => {
    setPositions(Object.fromEntries(CARDS.map((c) => [c.id, { ...c.initialPos }])));
    setZOrder(CARDS.map((c) => c.id));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#68645A]">
          Interactive Deliverable Board · Drag Cards to Rearrange
        </div>
        <button
          type="button"
          onClick={resetBoard}
          className="inline-flex items-center gap-1.5 border border-[#0B0B09]/40 bg-[#FBF9F3] px-2.5 py-1 font-mono text-[11px] font-bold uppercase hover:bg-[#FF5A1F]"
        >
          <RotateCcw className="h-3 w-3" /> Reset Layout
        </button>
      </div>

      {/* Desktop / Tablet Free-Drag Canvas */}
      <div
        ref={boardRef}
        className="bg-dots-cream relative hidden h-[360px] overflow-hidden border-2 border-[#0B0B09] shadow-[6px_6px_0px_#0B0B09] md:block"
      >
        <div className="pointer-events-none absolute bottom-3 right-4 font-display text-5xl font-extrabold uppercase tracking-tighter text-[#0B0B09]/5">
          DRAG & BUILD
        </div>

        {CARDS.map((card) => {
          const pos = positions[card.id];
          const zIndex = zOrder.indexOf(card.id) + 10;
          return (
            <div
              key={card.id}
              data-cursor="DRAG"
              onPointerDown={(e) => handlePointerDown(card.id, e)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={cn(
                "absolute w-[236px] cursor-grab select-none border-2 border-[#0B0B09] p-4 shadow-[4px_4px_0px_#0B0B09] transition-shadow hover:shadow-[7px_7px_0px_#0B0B09] active:cursor-grabbing",
                card.bg
              )}
              style={{
                zIndex,
                transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${pos.rot}deg)`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="dark">{card.weekLabel}</Badge>
                <button
                  type="button"
                  data-cursor="OPEN"
                  onClick={() => onInspectModule(card.module)}
                  aria-label={`Inspect ${card.title}`}
                  className="grid h-7 w-7 place-items-center border border-[#0B0B09] bg-[#FBF9F3] hover:bg-[#0B0B09] hover:text-[#F7F2E8]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <h4 className="mt-3 font-display text-lg font-extrabold leading-tight text-[#0B0B09]">
                {card.title}
              </h4>
              <p className="mt-1 text-xs font-medium text-[#2E302C]">{card.subtitle}</p>
            </div>
          );
        })}
      </div>

      {/* Mobile Clean Grid Fallback */}
      <div className="grid gap-3 sm:grid-cols-2 md:hidden">
        {CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onInspectModule(card.module)}
            className={cn(
              "border-2 border-[#0B0B09] p-4 text-left shadow-[3px_3px_0px_#0B0B09]",
              card.bg
            )}
          >
            <div className="flex items-center justify-between">
              <Badge variant="dark">{card.weekLabel}</Badge>
              <ArrowUpRight className="h-4 w-4" />
            </div>
            <div className="mt-2 font-display text-lg font-extrabold">{card.title}</div>
            <div className="mt-0.5 text-xs text-[#2E302C]">{card.subtitle}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
