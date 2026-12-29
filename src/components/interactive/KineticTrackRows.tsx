import { useState } from "react";
import { Cpu, Database, GitBranch, Layers, ArrowUpRight } from "lucide-react";
import { INITIAL_MODULES } from "@/data/syllabus";
import type { Module } from "@/types";
import { cn } from "@/utils/cn";

const TRACK_ROWS = [
  {
    id: "tr-1",
    left: "Engineering",
    right: "Foundations",
    weeks: "W01–02",
    output: "Tested Python CLI & REST API Client",
    icon: GitBranch,
    module: INITIAL_MODULES[0],
  },
  {
    id: "tr-2",
    left: "Machine",
    right: "Learning",
    weeks: "W03–04",
    output: "Trained Scikit-learn & PyTorch Models",
    icon: Cpu,
    module: INITIAL_MODULES[3],
  },
  {
    id: "tr-3",
    left: "Retrieval",
    right: "& Knowledge",
    weeks: "W07–08",
    output: "Evaluated FAISS / Chroma RAG Assistant",
    icon: Database,
    module: INITIAL_MODULES[6],
  },
  {
    id: "tr-4",
    left: "Agentic",
    right: "& Production",
    weeks: "W09–16",
    output: "Stateful LangGraph + FastAPI + Docker",
    icon: Layers,
    module: INITIAL_MODULES[9],
  },
];

/**
 * Full-width hairline-divided kinetic rows inspired by shravanpandala.dev's Services list.
 * Hovering or tapping rotates the central Signal Orange badge and reveals the weekly output.
 */
export function KineticTrackRows({
  onInspectModule,
}: {
  onInspectModule: (mod: Module) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="border-t border-[#0B0B09]/25">
      {TRACK_ROWS.map((row) => {
        const Icon = row.icon;
        const active = hoveredId === row.id;
        return (
          <button
            key={row.id}
            type="button"
            data-cursor="INSPECT"
            onPointerEnter={() => setHoveredId(row.id)}
            onPointerLeave={() => setHoveredId(null)}
            onClick={() => onInspectModule(row.module)}
            className="group flex w-full flex-col justify-between gap-3 border-b border-[#0B0B09]/20 py-5 text-left transition-colors hover:bg-[#FBF9F3]/80 sm:flex-row sm:items-center sm:px-3"
          >
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="font-mono text-xs font-bold text-[#B23C0C]">{row.weeks}</span>
              <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#0B0B09] sm:text-3xl">
                {row.left}
              </span>

              <span
                className={cn(
                  "inline-grid h-10 w-14 place-items-center border-2 border-[#0B0B09] bg-[#FF5A1F] text-[#0B0B09] transition-transform duration-300 ease-out",
                  active ? "scale-110 -rotate-12 bg-[#0B0B09] text-[#FF5A1F]" : "rotate-0"
                )}
                aria-hidden="true"
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform duration-500",
                    active && "rotate-90"
                  )}
                />
              </span>

              <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#0B0B09] sm:text-3xl">
                {row.right}
              </span>
            </div>

            <div className="flex items-center gap-3 pl-9 sm:pl-0">
              <span className="font-mono text-xs font-semibold text-[#4A473F] transition-colors group-hover:text-[#0B0B09]">
                {row.output}
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#B23C0C] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
