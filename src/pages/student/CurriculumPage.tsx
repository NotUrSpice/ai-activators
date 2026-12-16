import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Search,
} from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/context/AppContext";
import {
  ASSESSMENT_DISTRIBUTION,
  CAPSTONE_CATEGORIES,
  CAPSTONE_DELIVERABLES,
  CAPSTONE_SCHEDULE,
} from "@/data/syllabus";
import { curriculumService } from "@/services/curriculumService";
import type { Module } from "@/types";
import { cn } from "@/utils/cn";

const MONTH_FILTERS = [
  "All",
  "Month 1 · Weeks 1–2",
  "Month 1 · Weeks 3–4",
  "Month 2 · Weeks 5–6",
  "Month 2 · Weeks 7–8",
  "Month 3 · Weeks 9–11",
  "Month 3 · Week 12",
  "Month 4 · Weeks 13–14",
  "Month 4 · Weeks 15–16",
];

// Alternating muted module tones per phase to communicate 6-month progression
const PHASE_TONES: Record<
  string,
  "beige" | "sage" | "mist" | "lavender" | "clay" | "ochre" | "techgreen" | "concrete"
> = {
  "Phase I": "beige",
  "Phase II": "sage",
  "Phase III": "mist",
  "Phase IV": "lavender",
  "Phase V": "clay",
  "Phase VI": "ochre",
  "Phase VII": "techgreen",
  "Phase VIII": "concrete",
};

export function CurriculumPage() {
  const { student, toggleWeekCompleted, notify } = useApp();
  const [modules, setModules] = useState<Module[]>([]);
  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState("All");
  const [expandedIds, setExpandedIds] = useState<string[]>(["week-01", "week-02"]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    curriculumService.getModules().then((data) => {
      if (!active) return;
      setModules(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleComplete = async (mod: Module) => {
    const wasDone = student.completedWeekIds.includes(mod.id);
    await toggleWeekCompleted(mod.id);
    notify({
      title: wasDone
        ? `Marked Week ${mod.weekNumber} Incomplete`
        : `Week ${mod.weekNumber} Completed`,
      description: mod.title,
      variant: wasDone ? "info" : "success",
    });
  };

  const filtered = modules.filter((m) => {
    const matchesMonth = monthFilter === "All" || m.monthLabel === monthFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.phaseTitle.toLowerCase().includes(q) ||
      m.specificLearningFocus.toLowerCase().includes(q) ||
      m.technologies.some((t) => t.toLowerCase().includes(q));
    return matchesMonth && matchesQuery;
  });

  const completedCount = student.completedWeekIds.length;
  const pct = modules.length ? Math.round((completedCount / modules.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border-2 border-[#11110F] bg-[#FAF7EE] p-6 shadow-[4px_4px_0px_#11110F]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <Badge variant="orange" className="mb-2">
              Authoritative Syllabus · 8 Phases · 16 Guided Weeks + 4-Week Capstone
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Six-Month Curriculum Explorer
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#585850]">
              Each phase uses a distinct muted surface tone to reflect your progression from
              Engineering Foundations through Production AI & System Design.
            </p>
          </div>

          <div className="w-full max-w-xs border border-[#11110F]/40 bg-[#F3EEDF] p-3.5">
            <div className="mb-1.5 flex items-center justify-between font-mono text-xs font-bold uppercase">
              <span>Cohort Progress</span>
              <span>
                {completedCount}/{modules.length} ({pct}%)
              </span>
            </div>
            <Progress value={pct} tone="orange" />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-[#11110F]/20 pt-5 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#585850]" />
            <Input
              className="pl-9"
              placeholder="Search weeks, technologies (PyTorch, RAG, LangGraph, MCP, FastAPI)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {MONTH_FILTERS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setMonthFilter(label)}
                className={cn(
                  "border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase transition-colors",
                  monthFilter === label
                    ? "border-[#11110F] bg-[#2457FF] text-[#F3EEDF]"
                    : "border-[#11110F]/35 bg-[#F3EEDF] text-[#11110F] hover:bg-[#E6DCC5]"
                )}
              >
                {label === "All" ? "All Weeks" : label.replace("Month ", "M")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Phase Progression Color Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(PHASE_TONES).map(([phase, tone]) => (
          <Badge key={phase} variant={tone}>
            {phase}
          </Badge>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Matching Curriculum Weeks"
          description="Try clearing your search query or selecting 'All Weeks'."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch("");
            setMonthFilter("All");
          }}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((mod) => {
            const isExpanded = expandedIds.includes(mod.id);
            const isCompleted = student.completedWeekIds.includes(mod.id);
            const phaseTone = PHASE_TONES[mod.phaseNumber] ?? "beige";

            return (
              <Card
                key={mod.id}
                shadow={isCompleted ? "subtle" : "none"}
                borderWeight={isCompleted ? "thick" : "thin"}
                tone={phaseTone}
              >
                <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => void handleToggleComplete(mod)}
                      className={cn(
                        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-[#11110F] transition-colors",
                        isCompleted
                          ? "bg-[#11110F] text-[#A9C6B0]"
                          : "bg-[#FAF7EE] text-[#585850] hover:bg-[#FF5722] hover:text-[#11110F]"
                      )}
                      title={isCompleted ? "Mark incomplete" : "Mark week complete"}
                      aria-label={`Toggle Week ${mod.weekNumber} completion`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="dark">Week {String(mod.weekNumber).padStart(2, "0")}</Badge>
                        <Badge variant="outline">
                          {mod.phaseNumber}: {mod.phaseTitle}
                        </Badge>
                        <span className="font-mono text-[11px] font-semibold text-[#2E302C]">
                          {mod.monthLabel}
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-xl font-bold uppercase tracking-tight">
                        {mod.title}
                      </h2>
                      <p className="mt-1 text-sm text-[#2E302C]">{mod.specificLearningFocus}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpand(mod.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 self-end border border-[#11110F] bg-[#FAF7EE] px-3 py-2 font-mono text-xs font-bold uppercase hover:bg-[#F3EEDF] sm:self-center"
                    aria-expanded={isExpanded}
                  >
                    <span>{isExpanded ? "Collapse" : "Inspect"}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <CardContent className="border-t border-[#11110F]/30 bg-[#FAF7EE] p-5">
                    <div className="mb-4 border border-[#11110F]/25 bg-[#F3EEDF] p-4">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2457FF]">
                        Learning Objective
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#11110F]">{mod.objective}</p>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-12">
                      <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-4 lg:col-span-6">
                        <div className="mb-2 font-mono text-xs font-bold uppercase text-[#FF5722]">
                          Syllabus Topics
                        </div>
                        <div className="space-y-3">
                          {mod.topics.map((group, idx) => (
                            <div key={idx}>
                              {group.groupTitle && (
                                <div className="mb-1 font-mono text-[11px] font-bold uppercase text-[#11110F]">
                                  {group.groupTitle}
                                </div>
                              )}
                              <ul className="grid gap-1 text-xs text-[#2E302C] sm:grid-cols-2">
                                {group.items.map((item) => (
                                  <li key={item} className="flex items-start gap-1.5">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#FF5722]" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4 lg:col-span-6">
                        <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-4">
                          <div className="mb-2 font-mono text-xs font-bold uppercase text-[#2457FF]">
                            Practical Implementation
                          </div>
                          <ul className="space-y-1.5 text-xs font-medium text-[#2E302C]">
                            {mod.practicalImplementation.map((step) => (
                              <li key={step} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2457FF]" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="border border-[#11110F]/35 bg-[#E6DCC5] p-4">
                          <div className="font-mono text-[10px] font-bold uppercase text-[#9A2E07]">
                            Phase / Weekly Deliverable
                          </div>
                          <p className="mt-1 text-sm font-bold text-[#11110F]">{mod.deliverable}</p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {mod.technologies.map((t) => (
                              <Badge key={t} variant="outline" className="text-[10px]">
                                {t}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {mod.scopeLimitation && (
                          <div className="flex items-start gap-2 border border-[#11110F]/35 bg-[#E6C96C]/45 p-3 text-xs text-[#11110F]">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>
                              <strong>Scope Limitation:</strong> {mod.scopeLimitation}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card shadow="none" borderWeight="thin" tone="mist" className="lg:col-span-7">
          <CardContent className="p-6">
            <Badge variant="navy" className="mb-3">
              Months 5–6 · Independent Capstone
            </Badge>
            <h3 className="font-display text-2xl font-bold uppercase">
              Four-Week Capstone Milestones & Deliverables
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {CAPSTONE_SCHEDULE.map((item) => (
                <div key={item.weekLabel} className="border border-[#11110F]/30 bg-[#FAF7EE] p-3">
                  <div className="font-mono text-[11px] font-bold uppercase text-[#2457FF]">
                    {item.weekLabel}
                  </div>
                  <div className="mt-1 text-xs font-semibold">{item.milestone}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-[#11110F]/25 pt-4">
              <div className="mb-2 font-mono text-xs font-bold uppercase text-[#2E302C]">
                Suggested Project Categories
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CAPSTONE_CATEGORIES.map((cat) => (
                  <Badge key={cat} variant="outline" className="text-[10px]">
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="surface" className="lg:col-span-5">
          <CardContent className="p-6">
            <div className="mb-3 flex items-center gap-2">
              <Award className="h-5 w-5 text-[#FF5722]" />
              <h3 className="font-display text-xl font-bold uppercase">
                Assessment Framework (100%)
              </h3>
            </div>
            <div className="space-y-2.5">
              {ASSESSMENT_DISTRIBUTION.map((row) => (
                <div
                  key={row.component}
                  className="flex items-center justify-between border border-[#11110F]/25 bg-[#F3EEDF] px-3 py-2 text-xs font-semibold"
                >
                  <span>{row.component}</span>
                  <Badge variant="dark">{row.weight}%</Badge>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-[#11110F]/20 pt-3 font-mono text-[11px] text-[#585850]">
              Required deliverables include {CAPSTONE_DELIVERABLES.length} items including GitHub
              history, evaluation evidence, deployed app, and individual technical defence.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
