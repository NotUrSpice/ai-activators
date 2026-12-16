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
import { Input, Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

const MONTH_OPTIONS = [
  { id: "All", label: "All 16 Weeks" },
  { id: "Month 1", label: "Month 1 (Weeks 1–4)" },
  { id: "Month 2", label: "Month 2 (Weeks 5–8)" },
  { id: "Month 3", label: "Month 3 (Weeks 9–12)" },
  { id: "Month 4", label: "Month 4 (Weeks 13–16)" },
];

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
  const [sectionTab, setSectionTab] = useState("weeks");
  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState("All");
  const [expandedIds, setExpandedIds] = useState<string[]>(["week-01"]);
  const [activeTabByWeek, setActiveTabByWeek] = useState<Record<string, string>>({});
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
    const matchesMonth = monthFilter === "All" || m.monthLabel.startsWith(monthFilter);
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
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="border border-[#11110F]/30 bg-[#FAF7EE] p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <Badge variant="orange" className="mb-2">
              8 Phases · 16 Guided Weeks + 4-Week Capstone
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Six-Month Curriculum Explorer
            </h1>
          </div>

          <div className="w-full max-w-xs border border-[#11110F]/30 bg-[#F3EEDF] p-3">
            <div className="mb-1.5 flex items-center justify-between font-mono text-xs font-bold uppercase">
              <span>Progress</span>
              <span>
                {completedCount}/{modules.length} ({pct}%)
              </span>
            </div>
            <Progress value={pct} tone="orange" />
          </div>
        </div>
      </div>

      <Tabs value={sectionTab} onValueChange={setSectionTab}>
        <TabsList>
          <TabsTrigger value="weeks">16-Week Syllabus</TabsTrigger>
          <TabsTrigger value="capstone">Capstone & Grading</TabsTrigger>
        </TabsList>

        <TabsContent value="weeks" className="mt-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#585850]" />
              <Input
                className="pl-9"
                placeholder="Search weeks or technologies (PyTorch, RAG, LangGraph, MCP, FastAPI)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="md:col-span-4">
              <Select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                aria-label="Filter by month"
              >
                {MONTH_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse border border-[#11110F]/20 bg-[#E6DCC5]"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No Matching Curriculum Weeks"
              description="Try clearing your search query or selecting 'All 16 Weeks'."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch("");
                setMonthFilter("All");
              }}
            />
          ) : (
            <div className="space-y-2.5">
              {filtered.map((mod) => {
                const isExpanded = expandedIds.includes(mod.id);
                const isCompleted = student.completedWeekIds.includes(mod.id);
                const phaseTone = PHASE_TONES[mod.phaseNumber] ?? "beige";
                const activeTab = activeTabByWeek[mod.id] ?? "topics";

                return (
                  <Card
                    key={mod.id}
                    shadow="none"
                    borderWeight={isCompleted ? "thick" : "thin"}
                    tone={phaseTone}
                  >
                    <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => void handleToggleComplete(mod)}
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center border border-[#11110F] transition-colors",
                            isCompleted
                              ? "bg-[#11110F] text-[#A9C6B0]"
                              : "bg-[#FAF7EE] text-[#585850] hover:bg-[#FF5722] hover:text-[#11110F]"
                          )}
                          title={isCompleted ? "Mark incomplete" : "Mark week complete"}
                          aria-label={`Toggle Week ${mod.weekNumber} completion`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </button>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="dark">
                              W{String(mod.weekNumber).padStart(2, "0")}
                            </Badge>
                            <span className="font-mono text-[11px] font-bold uppercase text-[#2E302C]">
                              {mod.phaseNumber}: {mod.phaseTitle}
                            </span>
                          </div>
                          <h2 className="mt-1 font-display text-lg font-bold uppercase tracking-tight">
                            {mod.title}
                          </h2>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleExpand(mod.id)}
                        className="inline-flex shrink-0 items-center gap-1.5 self-end border border-[#11110F]/40 bg-[#FAF7EE] px-3 py-1.5 font-mono text-xs font-bold uppercase hover:bg-[#F3EEDF] sm:self-center"
                        aria-expanded={isExpanded}
                      >
                        <span>{isExpanded ? "Hide" : "Inspect"}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <CardContent className="border-t border-[#11110F]/25 bg-[#FAF7EE] p-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#11110F]/15 pb-3">
                          <p
                            className="line-clamp-1 text-sm font-semibold text-[#11110F]"
                            title={mod.objective}
                          >
                            <span className="mr-2 font-mono text-[11px] font-bold uppercase text-[#2457FF]">
                              Objective:
                            </span>
                            {mod.objective}
                          </p>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-[#585850]">
                            {mod.monthLabel}
                          </span>
                        </div>

                        <Tabs
                          value={activeTab}
                          onValueChange={(val) =>
                            setActiveTabByWeek((prev) => ({ ...prev, [mod.id]: val }))
                          }
                        >
                          <TabsList>
                            <TabsTrigger value="topics">Topics</TabsTrigger>
                            <TabsTrigger value="practical">Practical Tasks</TabsTrigger>
                            <TabsTrigger value="deliverable">Deliverable</TabsTrigger>
                          </TabsList>

                          <TabsContent
                            value="topics"
                            className="border border-[#11110F]/20 bg-[#F3EEDF] p-4"
                          >
                            <div className="space-y-3">
                              {mod.topics.map((group, idx) => (
                                <div key={idx}>
                                  {group.groupTitle && (
                                    <div className="mb-1.5 font-mono text-[11px] font-bold uppercase text-[#FF5722]">
                                      {group.groupTitle}
                                    </div>
                                  )}
                                  <ul className="grid gap-1.5 text-xs text-[#2E302C] sm:grid-cols-2">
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
                          </TabsContent>

                          <TabsContent
                            value="practical"
                            className="border border-[#11110F]/20 bg-[#F3EEDF] p-4"
                          >
                            <ul className="space-y-2 text-xs font-medium text-[#2E302C]">
                              {mod.practicalImplementation.map((step) => (
                                <li key={step} className="flex items-start gap-2">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2457FF]" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </TabsContent>

                          <TabsContent
                            value="deliverable"
                            className="space-y-3 border border-[#11110F]/20 bg-[#E6DCC5] p-4"
                          >
                            <div>
                              <div className="font-mono text-[10px] font-bold uppercase text-[#9A2E07]">
                                Phase / Weekly Deliverable
                              </div>
                              <p className="mt-1 text-sm font-bold text-[#11110F]">
                                {mod.deliverable}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {mod.technologies.map((t) => (
                                <Badge key={t} variant="outline" className="text-[10px]">
                                  {t}
                                </Badge>
                              ))}
                            </div>
                            {mod.scopeLimitation && (
                              <div className="flex items-start gap-2 border border-[#11110F]/30 bg-[#E6C96C]/55 p-3 text-xs text-[#11110F]">
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>
                                  <strong>Scope Limitation:</strong> {mod.scopeLimitation}
                                </span>
                              </div>
                            )}
                          </TabsContent>
                        </Tabs>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="capstone" className="mt-5">
          <div className="grid gap-6 lg:grid-cols-12">
            <Card shadow="none" borderWeight="thin" tone="mist" className="lg:col-span-7">
              <CardContent className="p-6">
                <Badge variant="navy" className="mb-3">
                  Months 5–6 · Independent Capstone
                </Badge>
                <h3 className="font-display text-2xl font-bold uppercase">
                  Four-Week Capstone Milestones
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {CAPSTONE_SCHEDULE.map((item) => (
                    <div
                      key={item.weekLabel}
                      className="border border-[#11110F]/25 bg-[#FAF7EE] p-3"
                    >
                      <div className="font-mono text-[11px] font-bold uppercase text-[#2457FF]">
                        {item.weekLabel}
                      </div>
                      <div className="mt-1 text-xs font-semibold">{item.milestone}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-t border-[#11110F]/20 pt-4">
                  <div className="mb-2 font-mono text-xs font-bold uppercase text-[#2E302C]">
                    Project Categories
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
                <div className="space-y-2">
                  {ASSESSMENT_DISTRIBUTION.map((row) => (
                    <div
                      key={row.component}
                      className="flex items-center justify-between border border-[#11110F]/20 bg-[#F3EEDF] px-3 py-2 text-xs font-semibold"
                    >
                      <span>{row.component}</span>
                      <Badge variant="dark">{row.weight}%</Badge>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-t border-[#11110F]/20 pt-3 font-mono text-[11px] text-[#585850]">
                  Includes {CAPSTONE_DELIVERABLES.length} required deliverables and an individual
                  technical defence.
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
