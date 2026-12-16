import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Github,
  Linkedin,
  Mail,
  Plus,
  Rocket,
  Terminal,
} from "lucide-react";
import { BrandLockup } from "@/components/common/BrandMark";
import { MarqueeBand } from "@/components/common/MarqueeBand";
import { ModuleDetailDialog } from "@/components/common/ModuleDetailDialog";
import { SectionHeader } from "@/components/common/SectionHeader";
import { TagRow } from "@/components/common/TagRow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApp } from "@/context/AppContext";
import { COHORT_CONFIG, LANDING_FAQS, SELECTION_STAGES } from "@/data/cohortConfig";
import {
  CAPSTONE_SCHEDULE,
  COMPETENCY_PILLARS,
  DESIGN_PRINCIPLES,
  DOCUMENTATION_PHILOSOPHY,
  INITIAL_MODULES,
  LEARNING_LEVELS,
} from "@/data/syllabus";
import type { Module } from "@/types";
import { cn } from "@/utils/cn";

const MONTH_TABS = [
  { id: "m1", label: "Month 1 (W1–4)", weeks: [1, 2, 3, 4] },
  { id: "m2", label: "Month 2 (W5–8)", weeks: [5, 6, 7, 8] },
  { id: "m3", label: "Month 3 (W9–12)", weeks: [9, 10, 11, 12] },
  { id: "m4", label: "Month 4 (W13–16)", weeks: [13, 14, 15, 16] },
];

const PHASE_SURFACE_TONES: Record<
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

export function LandingPage() {
  const { setRole } = useApp();
  const navigate = useNavigate();
  const [curriculumView, setCurriculumView] = useState("syllabus");
  const [selectedMonth, setSelectedMonth] = useState("m1");
  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>(LANDING_FAQS[0].id);

  const activeMonthObj = MONTH_TABS.find((m) => m.id === selectedMonth) ?? MONTH_TABS[0];
  const previewModules = INITIAL_MODULES.filter((m) =>
    activeMonthObj.weeks.includes(m.weekNumber)
  );

  const openStudentPortal = (path = "/student") => {
    setRole("student");
    navigate(path);
  };

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="bg-grid-dark relative border-b-2 border-[#11110F] text-[#F3EEDF]">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-20 lg:pt-20">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 border border-[#F3EEDF]/40 bg-[#202321] px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-widest">
                <span className="h-2.5 w-2.5 bg-[#FF5722]" />
                <span>NeuraCET × CGPU Student Wing</span>
                <span className="text-[#F3EEDF]/40">·</span>
                <span className="text-[#B8C9D9]">CET Trivandrum</span>
              </div>

              <h1 className="font-display text-5xl font-bold uppercase leading-[0.88] tracking-[-0.06em] sm:text-7xl lg:text-[5.5rem]">
                Zero to{" "}
                <span className="inline-block border-2 border-[#F3EEDF] bg-[#FF5722] px-3 py-0.5 text-[#11110F] shadow-[6px_6px_0px_#2457FF]">
                  AI Engineering.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-[#F3EEDF]/80">
                A six-month, screening-based cohort turning CET undergraduates from prompt users into
                engineers who build, evaluate, and deploy real AI systems.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/apply">
                  <Button
                    size="lg"
                    variant="primary"
                    className="border-[#F3EEDF] shadow-[5px_5px_0px_#F3EEDF]"
                  >
                    Apply for Cohort 01
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a href="#curriculum">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="border-[#F3EEDF] shadow-[5px_5px_0px_#FF5722]"
                  >
                    Explore Curriculum
                    <BookOpen className="h-4 w-4" />
                  </Button>
                </a>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => openStudentPortal("/student")}
                  className="border-[#F3EEDF]/50 bg-[#202321] text-[#F3EEDF] shadow-none hover:bg-[#F3EEDF] hover:text-[#11110F]"
                >
                  Open Portal Demo
                </Button>
              </div>
            </div>

            {/* Clean Cohort Snapshot Card */}
            <div className="lg:col-span-4">
              <div className="border-2 border-[#F3EEDF] bg-[#F3EEDF] p-5 text-[#11110F] shadow-[8px_8px_0px_#FF5722]">
                <div className="flex items-center justify-between border-b border-[#11110F]/25 pb-3 font-mono text-[11px] font-bold uppercase tracking-wider">
                  <span>{COHORT_CONFIG.batchCode}</span>
                  <span className="bg-[#2457FF] px-2 py-0.5 text-[#F3EEDF]">Screening Open</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="border border-[#11110F]/35 bg-[#FAF7EE] p-3">
                    <div className="font-display text-3xl font-bold leading-none">6 MO</div>
                    <div className="mt-1 font-mono text-[10px] font-bold uppercase text-[#585850]">
                      16W + 4W Capstone
                    </div>
                  </div>
                  <div className="border border-[#11110F] bg-[#FF5722] p-3">
                    <div className="font-display text-3xl font-bold leading-none">35–40</div>
                    <div className="mt-1 font-mono text-[10px] font-bold uppercase text-[#11110F]">
                      Cohort Intake
                    </div>
                  </div>
                  <div className="border border-[#11110F] bg-[#2457FF] p-3 text-[#F3EEDF]">
                    <div className="font-display text-3xl font-bold leading-none">3 HRS</div>
                    <div className="mt-1 font-mono text-[10px] font-bold uppercase text-[#F3EEDF]/85">
                      1h Learn + 2h Build
                    </div>
                  </div>
                  <div className="border border-[#11110F]/35 bg-[#D8E0D2] p-3">
                    <div className="font-display text-3xl font-bold leading-none">8</div>
                    <div className="mt-1 font-mono text-[10px] font-bold uppercase text-[#2E302C]">
                      Phases
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <MarqueeBand
          tone="orange"
          items={[
            "LEARN → BUILD → DEPLOY",
            "NEURACET × CGPU STUDENT WING",
            "PYTHON · PYTORCH · LLMS · RAG · LANGGRAPH · MCP · FASTAPI · DOCKER",
            "35–40 COHORT SEATS",
          ]}
        />
      </section>

      {/* 01 ABOUT SECTION — Clean 2-column layout without nested box clutter */}
      <section id="about" className="bg-dots-cream border-b-2 border-[#11110F] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="01"
            label="Programme Identity"
            title="From passive AI users to active AI engineers."
            accent="ochre"
          />

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <p className="text-lg font-medium leading-relaxed text-[#11110F]">
                {DOCUMENTATION_PHILOSOPHY}
              </p>
              <div className="border-l-4 border-[#FF5722] bg-[#FAF7EE] px-4 py-3 text-sm text-[#2E302C]">
                Open to CET undergraduates across <strong>all engineering branches</strong>. Prior
                AI/ML experience is <strong>not mandatory</strong> — Week 1 calibrates Python and
                Git workflows.
              </div>
            </div>

            <div className="space-y-2.5 lg:col-span-6">
              {LEARNING_LEVELS.map((lvl, idx) => (
                <div
                  key={lvl.level}
                  className={cn(
                    "border border-[#11110F]/35 p-4",
                    idx === 0
                      ? "bg-[#E6DCC5]"
                      : idx === 1
                      ? "bg-[#B8C9D9]/65"
                      : "bg-[#D9C6E5]/55"
                  )}
                >
                  <div className="font-mono text-xs font-bold uppercase text-[#11110F]">
                    {lvl.level}
                  </div>
                  <p className="mt-1 text-sm font-bold leading-snug text-[#11110F]">
                    {lvl.capability}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 02 LEARNING JOURNEY & WEEKLY CADENCE */}
      <section id="journey" className="bg-dots-beige border-b-2 border-[#11110F] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="02"
            label="How It Works"
            title="Learn → Build → Deploy."
            kicker="Three focused hours per week across four core engineering pillars."
            accent="blue"
          />

          {/* 3-Step Methodology */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                num: "01",
                verb: "Learn",
                subtitle: "1 Hour / Week",
                bg: "bg-[#FAF7EE] text-[#11110F]",
                icon: Clock,
                desc: "Conceptual foundations in ML, RAG, and agent loops before framework abstraction.",
              },
              {
                num: "02",
                verb: "Build",
                subtitle: "2 Hours / Week",
                bg: "bg-[#FF5722] text-[#11110F]",
                icon: Terminal,
                desc: "Hands-on CET labs shipping tested Python APIs, models, RAG apps, and LangGraph agents.",
              },
              {
                num: "03",
                verb: "Deploy",
                subtitle: "2-Week Blocks",
                bg: "bg-[#303D5B] text-[#F3EEDF]",
                icon: Calendar,
                desc: "Evaluate with RAGAS/LangSmith, containerise with Docker, and defend a 4-week capstone.",
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className={cn(
                    "flex flex-col justify-between border-2 border-[#11110F] p-6 shadow-[4px_4px_0px_#11110F]",
                    step.bg
                  )}
                >
                  <div className="flex items-center justify-between font-mono text-xs font-bold uppercase opacity-85">
                    <span>
                      {step.num} · {step.subtitle}
                    </span>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="my-4 font-display text-4xl font-bold uppercase tracking-tight">
                    {step.verb}
                  </div>
                  <p className="text-sm font-medium leading-relaxed opacity-90">{step.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Compact 4-Pillar Row */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMPETENCY_PILLARS.map((pillar, idx) => {
              const tones = ["sage", "mist", "clay", "ochre"] as const;
              return (
                <Card
                  key={pillar.id}
                  shadow="none"
                  borderWeight="thin"
                  tone={tones[idx % tones.length]}
                >
                  <CardContent className="p-4">
                    <div className="font-mono text-[10px] font-bold uppercase text-[#2E302C]">
                      {pillar.roman}
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold uppercase leading-tight">
                      {pillar.title}
                    </h3>
                    <ul className="mt-3 space-y-1 border-t border-[#11110F]/20 pt-2.5 text-xs font-medium">
                      {pillar.competencies.slice(0, 2).map((comp) => (
                        <li key={comp} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 shrink-0 bg-[#11110F]" />
                          <span>{comp}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Clean single-line external platforms bar */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-[#11110F]/30 bg-[#FAF7EE] px-5 py-3.5">
            <div className="text-xs font-medium text-[#2E302C]">
              <span className="mr-2 font-mono font-bold uppercase text-[#2457FF]">
                Companion Resources:
              </span>
              NVIDIA DLI · Harvard CS50 · Stanford CS329Z & CS229 · DeepLearning.AI · Coursera ·
              Hugging Face
            </div>
            <button
              type="button"
              onClick={() => openStudentPortal("/student/resources")}
              className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-[#11110F] underline decoration-2 underline-offset-4 hover:text-[#FF5722]"
            >
              Browse Library <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 03 CURRICULUM PREVIEW — Clean Tabs: 16-Week Syllabus | 4-Week Capstone | Principles */}
      <section id="curriculum" className="bg-grid-cream border-b-2 border-[#11110F] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionHeader
              index="03"
              label="Authoritative Syllabus"
              title="16-Week Curriculum + Capstone."
              accent="orange"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => openStudentPortal("/student/curriculum")}
            >
              Full Explorer <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <Tabs value={curriculumView} onValueChange={setCurriculumView} className="mt-8">
            <TabsList>
              <TabsTrigger value="syllabus">Months 1–4 Syllabus</TabsTrigger>
              <TabsTrigger value="capstone">4-Week Capstone</TabsTrigger>
              <TabsTrigger value="principles">Design Principles</TabsTrigger>
            </TabsList>

            <TabsContent value="syllabus" className="mt-6 space-y-5">
              <div className="flex flex-wrap gap-2">
                {MONTH_TABS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMonth(m.id)}
                    className={cn(
                      "border px-3 py-1.5 font-mono text-xs font-bold uppercase transition-colors",
                      selectedMonth === m.id
                        ? "border-[#11110F] bg-[#2457FF] text-[#F3EEDF]"
                        : "border-[#11110F]/35 bg-[#FAF7EE] text-[#2E302C] hover:bg-[#E6DCC5]"
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {previewModules.map((mod) => {
                  const cardTone = PHASE_SURFACE_TONES[mod.phaseNumber] ?? "beige";
                  return (
                    <Card
                      key={mod.id}
                      shadow="subtle"
                      borderWeight="thin"
                      tone={cardTone}
                      onClick={() => setActiveModule(mod)}
                      className="brutal-interactive flex cursor-pointer flex-col justify-between"
                    >
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="dark">
                            Week {String(mod.weekNumber).padStart(2, "0")}
                          </Badge>
                          <span className="font-mono text-[10px] font-bold uppercase text-[#11110F]/80">
                            {mod.phaseNumber} · Details ↗
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-xl font-bold leading-tight text-[#11110F]">
                          {mod.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-1 text-xs text-[#2E302C]">
                          {mod.specificLearningFocus}
                        </p>
                        <TagRow tags={mod.technologies} className="mt-4" />
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="capstone" className="mt-6">
              <div className="border-2 border-[#11110F] bg-[#303D5B] p-6 text-[#F3EEDF]">
                <div className="mb-4 font-mono text-xs font-bold uppercase text-[#E6C96C]">
                  Weeks 17–20 · Independent Real-World Application & Defence
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {CAPSTONE_SCHEDULE.map((item) => (
                    <div
                      key={item.weekLabel}
                      className="border border-[#B8C9D9]/35 bg-[#202321]/70 p-4"
                    >
                      <div className="font-mono text-[11px] font-bold uppercase text-[#E6C96C]">
                        {item.weekLabel}
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#F3EEDF]">{item.milestone}</p>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="principles" className="mt-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {DESIGN_PRINCIPLES.slice(0, 4).map((p) => {
                  const crispTakeaway = p.description.split(". ")[0].replace(/\.$/, "") + ".";
                  return (
                    <div key={p.code} className="border border-[#11110F]/35 bg-[#FAF7EE] p-4">
                      <div className="font-mono text-[11px] font-bold text-[#FF5722]">
                        PRINCIPLE {p.code}
                      </div>
                      <div className="mt-1 font-display text-sm font-bold uppercase">{p.title}</div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#585850]">
                        {crispTakeaway}
                      </p>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>

          <ModuleDetailDialog module={activeModule} onClose={() => setActiveModule(null)} />
        </div>
      </section>

      {/* 04 ADMISSIONS & DATES */}
      <section id="selection" className="border-b-2 border-[#11110F] bg-[#FAF7EE] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="04"
            label="Admissions & Calendar"
            title="Selection & Key Dates."
            kicker="Screening checks clarity and consistency — no prior ML framework knowledge required."
            accent="blue"
          />

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {SELECTION_STAGES.map((stage, idx) => (
              <Card
                key={stage.step}
                shadow="none"
                borderWeight="thin"
                tone={idx === 0 ? "cream" : idx === 1 ? "beige" : "sage"}
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#585850]">
                      STEP {stage.step}
                    </span>
                    <Badge variant={idx === 1 ? "orange" : idx === 2 ? "blue" : "default"}>
                      {stage.badge}
                    </Badge>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold uppercase">{stage.title}</h3>
                  <ul className="mt-4 space-y-2 border-t border-[#11110F]/20 pt-3">
                    {stage.criteria.map((c) => (
                      <li key={c} className="flex items-start gap-2 text-xs font-semibold">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2457FF]" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Clean Compact Important Dates Strip */}
          <div id="dates" className="mt-8 border border-[#11110F]/35 bg-[#F3EEDF]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#11110F]/20 px-5 py-3">
              <span className="font-mono text-xs font-bold uppercase text-[#11110F]">
                Cohort 01 Milestone Calendar
              </span>
              <div className="flex gap-2">
                <Link to="/apply">
                  <Button size="sm" variant="primary">
                    Apply Now
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openStudentPortal("/student/screening")}
                >
                  Try Screening Demo
                </Button>
              </div>
            </div>
            <div className="grid divide-y divide-[#11110F]/15 md:grid-cols-5 md:divide-x md:divide-y-0">
              {COHORT_CONFIG.importantDates.map((item) => (
                <div
                  key={item.id}
                  className={cn("p-4", item.status === "active" && "bg-[#FF5722]/15")}
                >
                  <div className="font-mono text-xs font-extrabold uppercase text-[#FF5722]">
                    {item.date}
                  </div>
                  <div className="mt-1 font-display text-sm font-bold uppercase">
                    {item.label}
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase text-[#585850]">
                    {item.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 FAQ SECTION */}
      <section
        id="faq"
        className="bg-grid-dark border-b-2 border-[#11110F] py-16 text-[#F3EEDF] lg:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="05"
            label="FAQ"
            title="Questions before you apply?"
            dark
          />

          <div className="mt-8 space-y-2.5">
            {LANDING_FAQS.map((faq, idx) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={cn(
                    "border transition-colors",
                    isOpen
                      ? "border-[#F3EEDF] bg-[#F3EEDF] text-[#11110F]"
                      : "border-[#F3EEDF]/25 bg-[#202321] text-[#F3EEDF] hover:bg-[#343B36]/55"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "font-mono text-xs font-bold",
                          isOpen ? "text-[#FF5722]" : "text-[#E6C96C]"
                        )}
                      >
                        0{idx + 1}
                      </span>
                      <span className="font-display text-base font-bold uppercase tracking-tight">
                        {faq.question}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "grid h-7 w-7 shrink-0 place-items-center border border-current transition-transform",
                        isOpen && "rotate-45 border-[#11110F] bg-[#FF5722] text-[#11110F]"
                      )}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#11110F]/20 px-5 py-3.5 pl-12 text-sm leading-relaxed text-[#2E302C]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#090A09] py-10 text-[#F3EEDF]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <BrandLockup dark />
            <p className="mt-2 font-mono text-xs text-[#F3EEDF]/65">
              NeuraCET × CGPU Student Wing · College of Engineering Trivandrum
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <Link to="/apply" className="hover:text-[#FF5722]">
              Apply
            </Link>
            <span className="text-[#F3EEDF]/30">·</span>
            <button
              type="button"
              onClick={() => openStudentPortal("/student")}
              className="hover:text-[#FF5722]"
            >
              Student Portal
            </button>
            <span className="text-[#F3EEDF]/30">·</span>
            <button
              type="button"
              onClick={() => {
                setRole("admin");
                navigate("/admin");
              }}
              className="hover:text-[#B8C9D9]"
            >
              Coordinator
            </button>
            <span className="text-[#F3EEDF]/30">·</span>
            <a
              href="https://github.com/NeuraCET/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#FF5722]"
            >
              <Github className="h-3.5 w-3.5" /> GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/neuracet/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#B8C9D9]"
            >
              <Linkedin className="h-3.5 w-3.5" /> LinkedIn
            </a>
            <a
              href="https://neruacet.github.io"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#FF5722]"
            >
              <Rocket className="h-3.5 w-3.5" /> NeuraCET
            </a>
            <a
              href="mailto:neuracet@cet.ac.in"
              className="inline-flex items-center gap-1 hover:text-[#B8C9D9]"
            >
              <Mail className="h-3.5 w-3.5" /> Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
