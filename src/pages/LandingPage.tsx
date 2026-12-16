import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Github,
  Layers,
  Linkedin,
  Mail,
  Plus,
  Rocket,
  ShieldCheck,
  Terminal,
  Users,
} from "lucide-react";
import { BrandLockup } from "@/components/common/BrandMark";
import { MarqueeBand } from "@/components/common/MarqueeBand";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { cn } from "@/utils/cn";

const PHASE_FILTERS = [
  { id: "all", label: "All 16 Weeks" },
  { id: "Phase I", label: "I · Foundations" },
  { id: "Phase II", label: "II · ML & DL" },
  { id: "Phase III", label: "III · LLMs" },
  { id: "Phase IV", label: "IV · RAG" },
  { id: "Phase V", label: "V · Agents & MCP" },
  { id: "Phase VI", label: "VI · Eval" },
  { id: "Phase VII", label: "VII · Production" },
  { id: "Phase VIII", label: "VIII · System Design" },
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
  const [selectedPhase, setSelectedPhase] = useState("all");
  const [openFaqId, setOpenFaqId] = useState<string>(LANDING_FAQS[0].id);

  const previewModules =
    selectedPhase === "all"
      ? INITIAL_MODULES.slice(0, 6)
      : INITIAL_MODULES.filter((m) => m.phaseNumber === selectedPhase);

  const openStudentPortal = (path = "/student") => {
    setRole("student");
    navigate(path);
  };

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION — Bold Carbon (#090A09) editorial canvas with Signal Orange & Electric Blue anchors */}
      <section className="bg-grid-dark relative border-b-2 border-[#11110F] text-[#F3EEDF]">
        <div
          className="pointer-events-none absolute right-8 top-10 hidden h-36 w-36 rounded-full border-2 border-[#F3EEDF]/20 lg:block"
          style={{
            background:
              "repeating-linear-gradient(135deg, transparent 0 10px, rgba(243,238,223,0.11) 10px 12px)",
          }}
          aria-hidden="true"
        />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            {/* Left Main Hero Copy */}
            <div className="lg:col-span-8">
              <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 border border-[#F3EEDF]/45 bg-[#202321] px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-widest">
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

              <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-[#F3EEDF]/80 sm:text-xl">
                A six-month, screening-based applied AI engineering cohort for CET undergraduates.
                Move past passive prompt usage to architecting, evaluating, and deploying real ML,
                RAG, and agentic systems.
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
                  className="border-[#F3EEDF]/60 bg-[#202321] text-[#F3EEDF] shadow-none hover:bg-[#F3EEDF] hover:text-[#11110F]"
                >
                  Open Portal Demo
                </Button>
              </div>
            </div>

            {/* Right Architectural Signal Card */}
            <div className="lg:col-span-4">
              <div className="border-2 border-[#F3EEDF] bg-[#F3EEDF] p-5 text-[#11110F] shadow-[8px_8px_0px_#FF5722]">
                <div className="flex items-center justify-between border-b-2 border-[#11110F] pb-3 font-mono text-[11px] font-bold uppercase tracking-wider">
                  <span>{COHORT_CONFIG.batchCode}</span>
                  <span className="bg-[#2457FF] px-2 py-0.5 text-[#F3EEDF]">Screening Open</span>
                </div>

                <div className="bg-diagonal-hatch my-4 border border-[#11110F] bg-[#E6DCC5] p-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="border border-[#11110F] bg-[#FAF7EE] p-3">
                      <div className="font-display text-3xl font-bold leading-none">6 MO</div>
                      <div className="mt-1 font-mono text-[10px] font-bold uppercase text-[#585850]">
                        16W Guided + 4W Capstone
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
                        1h Learn + 2h Build / Wk
                      </div>
                    </div>
                    <div className="border border-[#11110F] bg-[#D8E0D2] p-3">
                      <div className="font-display text-3xl font-bold leading-none">8</div>
                      <div className="mt-1 font-mono text-[10px] font-bold uppercase text-[#2E302C]">
                        Progressive Phases
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between font-mono text-xs font-bold uppercase">
                  <span>2-Week Timetable Blocks</span>
                  <button
                    type="button"
                    onClick={() => openStudentPortal("/student/screening")}
                    className="underline decoration-2 underline-offset-4 hover:text-[#FF5722]"
                  >
                    Try Screening →
                  </button>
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

      {/* 01 ABOUT SECTION — Mood: Paper Cream + Archive Beige + Sage */}
      <section id="about" className="bg-dots-cream border-b-2 border-[#11110F] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="01"
            label="Programme Identity"
            title="An applied engineering movement, not a video playlist."
            kicker="Interacting with an AI application and engineering one are fundamentally different capabilities."
            accent="ochre"
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <Card shadow="brutal" borderWeight="thick" tone="surface" className="lg:col-span-7">
              <CardContent className="p-6 sm:p-8">
                <Badge variant="orange" className="mb-4">
                  Why AI Activators Exists
                </Badge>
                <p className="font-display text-2xl font-bold leading-snug tracking-tight text-[#11110F] sm:text-3xl">
                  From passive AI consumers to active AI engineers.
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#585850]">
                  {DOCUMENTATION_PHILOSOPHY}
                </p>
                <div className="mt-6 grid gap-3 border-t border-[#11110F]/25 pt-6 sm:grid-cols-2">
                  {[
                    "What problem the model is intended to solve",
                    "Which model or architecture is appropriate",
                    "How external knowledge & tools are integrated",
                    "How performance is measured & failures handled",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2.5 text-sm font-medium">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5722]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-4 lg:col-span-5">
              <Card shadow="none" borderWeight="thin" tone="sage">
                <CardContent className="p-6">
                  <Badge variant="blue" className="mb-3">
                    Who It Is For
                  </Badge>
                  <p className="text-sm font-medium leading-relaxed text-[#11110F]">
                    CET undergraduate students across <strong>every engineering branch</strong>{" "}
                    (CS, IE, ECE, EEE, ME, CE, AE) ready to commit 3+ hours weekly. Prior AI/ML
                    experience is <strong>not mandatory</strong> — Week 1 calibrates Python, Git,
                    and engineering workflows.
                  </p>
                </CardContent>
              </Card>

              <div className="border border-[#11110F]/40 bg-[#FAF7EE] p-5">
                <div className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-[#2457FF]">
                  Three Levels of Technical Development
                </div>
                <div className="space-y-2.5">
                  {LEARNING_LEVELS.map((lvl, idx) => (
                    <div
                      key={lvl.level}
                      className={cn(
                        "border border-[#11110F]/35 p-3",
                        idx === 0
                          ? "bg-[#E6DCC5]"
                          : idx === 1
                          ? "bg-[#B8C9D9]/60"
                          : "bg-[#D9C6E5]/55"
                      )}
                    >
                      <div className="font-mono text-xs font-bold uppercase text-[#11110F]">
                        {lvl.level}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#2E302C]">
                        {lvl.capability}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 LEARNING JOURNEY & COMPETENCY PILLARS — Mood: Archive Beige + Organic Muted Pillar Tones */}
      <section id="journey" className="bg-dots-beige border-b-2 border-[#11110F] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="02"
            label="Learning Journey"
            title="Learn → Build → Deploy across six months."
            kicker="Four interconnected competency pillars integrated across 16 guided weeks and a 4-week independent capstone."
            accent="blue"
          />

          {/* 3-Step Methodology */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                num: "01",
                verb: "Learn",
                subtitle: "Understand Before Frameworks",
                bg: "bg-[#FAF7EE] text-[#11110F]",
                shadow: "shadow-[5px_5px_0px_#11110F]",
                desc: "Conceptual foundations in ML, neural networks, transformers, embeddings, retrieval, and agent execution loops before abstracting them behind SDKs.",
              },
              {
                num: "02",
                verb: "Build",
                subtitle: "Progressive Weekly Deliverables",
                bg: "bg-[#FF5722] text-[#11110F]",
                shadow: "shadow-[5px_5px_0px_#11110F]",
                desc: "Every phase ships an evaluated artifact: tested API clients, trained models, grounded RAG apps, stateful LangGraph workflows, and FastAPI services.",
              },
              {
                num: "03",
                verb: "Deploy",
                subtitle: "Evaluate, Containerise & Defend",
                bg: "bg-[#303D5B] text-[#F3EEDF]",
                shadow: "shadow-[5px_5px_0px_#2457FF]",
                desc: "Systematic evaluation (RAGAS, LangSmith), Docker deployment, and a four-week independent capstone culminating in an individual technical defence.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className={cn(
                  "flex flex-col justify-between border-2 border-[#11110F] p-6",
                  step.bg,
                  step.shadow
                )}
              >
                <div className="flex items-center justify-between font-mono text-xs font-bold uppercase tracking-widest opacity-85">
                  <span>Stage {step.num}</span>
                  <span>{step.subtitle}</span>
                </div>
                <div className="my-6 font-display text-5xl font-bold uppercase tracking-tighter">
                  {step.verb}
                </div>
                <p className="text-sm font-medium leading-relaxed opacity-90">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Four Competency Pillars — Organic varied card tones with restrained 1px borders */}
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {COMPETENCY_PILLARS.map((pillar, idx) => {
              const tones = ["sage", "mist", "clay", "ochre"] as const;
              return (
                <Card
                  key={pillar.id}
                  shadow="none"
                  borderWeight="thin"
                  tone={tones[idx % tones.length]}
                  className="flex flex-col justify-between"
                >
                  <CardContent className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <Badge variant="dark">{pillar.roman}</Badge>
                      <span className="font-mono text-xs font-bold text-[#2E302C]">
                        0{idx + 1}/04
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold uppercase leading-tight">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium text-[#2E302C]">{pillar.subtitle}</p>
                    <ul className="mt-4 space-y-1.5 border-t border-[#11110F]/25 pt-3 text-xs font-medium text-[#11110F]">
                      {pillar.competencies.slice(0, 6).map((comp) => (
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
        </div>
      </section>

      {/* 03 PROGRAM STRUCTURE — Mood: Concrete + Sage + Blueprint Mist + Technical Green */}
      <section className="border-b-2 border-[#11110F] bg-[#FAF7EE] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="03"
            label="Weekly Cadence & Ecosystem"
            title="Three focused hours every week."
            kicker="Designed to integrate cleanly alongside CET semester coursework through dynamic two-week timetable blocks."
            accent="sage"
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <Card shadow="subtle" borderWeight="thin" tone="cream">
              <CardContent className="p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center border border-[#11110F] bg-[#FF5722]">
                  <Clock className="h-5 w-5 text-[#11110F]" />
                </div>
                <div className="font-mono text-xs font-bold uppercase text-[#9A2E07]">
                  1 Hour / Week
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase">
                  Structured Learning
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#585850]">
                  Conceptual architecture, trade-offs, and system mechanics led by NeuraCET leads and
                  faculty/industry advisors. Understand why a component exists before using an SDK.
                </p>
              </CardContent>
            </Card>

            <Card shadow="subtle" borderWeight="thin" tone="mist">
              <CardContent className="p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center border border-[#11110F] bg-[#2457FF] text-[#F3EEDF]">
                  <Terminal className="h-5 w-5" />
                </div>
                <div className="font-mono text-xs font-bold uppercase text-[#11110F]">
                  2 Hours / Week
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase">
                  Practical Project Building
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#2E302C]">
                  Hands-on engineering labs at CET CCF / Hybrid breakouts. Write code, test APIs,
                  debug retrieval/agent loops, review diffs, and ship weekly GitHub deliverables.
                </p>
              </CardContent>
            </Card>

            <Card shadow="subtle" borderWeight="thin" tone="techgreen">
              <CardContent className="p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center border border-[#11110F] bg-[#F3EEDF]">
                  <Calendar className="h-5 w-5 text-[#11110F]" />
                </div>
                <div className="font-mono text-xs font-bold uppercase text-[#2E302C]">
                  Adaptive Delivery
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase">
                  2-Week Timetable Blocks
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#11110F]/85">
                  Schedules are dynamically published in two-week blocks so session dates adjust
                  cleanly around CET series exams, lab cycles, and campus events.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Partner & External Learning Ecosystem */}
          <div className="mt-10 border border-[#11110F]/40 bg-[#D7D4CC]/60 p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#2457FF]">
                  Curated Companion Ecosystem
                </div>
                <h3 className="mt-1 font-display text-xl font-bold uppercase">
                  Supplementary Modules Mapped Directly to Cohort Weeks
                </h3>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openStudentPortal("/student/resources")}
              >
                Browse Resource Library
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                "NVIDIA Deep Learning Institute",
                "Harvard CS50",
                "Stanford CS329Z & CS229",
                "DeepLearning.AI",
                "Coursera Audit Tracks",
                "Hugging Face Learn",
                "Google ML Crash Course",
                "LangChain Academy",
              ].map((platform) => (
                <Badge key={platform} variant="outline" className="px-3 py-1.5 text-xs">
                  {platform}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04 CURRICULUM PREVIEW — Alternating Organic Phase Surfaces + Blueprint Navy Capstone */}
      <section id="curriculum" className="bg-grid-cream border-b-2 border-[#11110F] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="04"
            label="Authoritative Syllabus"
            title="16-Week Guided Curriculum + 4-Week Capstone."
            kicker="Populated directly from the NeuraCET × CGPU Student Wing AI Activators syllabus document."
            accent="orange"
          />

          {/* Phase filter tabs */}
          <div className="mt-8 flex flex-wrap gap-2">
            {PHASE_FILTERS.map((phase) => (
              <button
                key={phase.id}
                type="button"
                onClick={() => setSelectedPhase(phase.id)}
                className={cn(
                  "border px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-all",
                  selectedPhase === phase.id
                    ? "border-[#11110F] bg-[#FF5722] text-[#11110F] shadow-[2px_2px_0px_#11110F]"
                    : "border-[#11110F]/40 bg-[#FAF7EE] text-[#2E302C] hover:bg-[#E6DCC5]"
                )}
              >
                {phase.label}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {previewModules.map((mod) => {
              const cardTone = PHASE_SURFACE_TONES[mod.phaseNumber] ?? "beige";
              return (
                <Card
                  key={mod.id}
                  shadow="subtle"
                  borderWeight="thin"
                  tone={cardTone}
                  className="flex flex-col justify-between"
                >
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="dark">Week {String(mod.weekNumber).padStart(2, "0")}</Badge>
                      <span className="font-mono text-[11px] font-bold uppercase text-[#11110F]/80">
                        {mod.phaseNumber}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold leading-tight text-[#11110F]">
                      {mod.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#2E302C]">
                      {mod.specificLearningFocus}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {mod.technologies.slice(0, 4).map((tech) => (
                        <Badge key={tech} variant="outline" className="text-[10px]">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                  <div className="border-t border-[#11110F]/25 bg-[#FAF7EE]/85 px-5 py-3">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2457FF]">
                      Deliverable
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-[#11110F]">
                      {mod.deliverable}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* 4-Week Capstone Strip — Blueprint Navy (#303D5B) */}
          <div className="mt-10 border-2 border-[#11110F] bg-[#303D5B] p-6 text-[#F3EEDF] shadow-[6px_6px_0px_#11110F]">
            <div className="flex flex-col justify-between gap-4 border-b border-[#F3EEDF]/20 pb-5 md:flex-row md:items-center">
              <div>
                <Badge variant="orange" className="mb-2">
                  Weeks 17–20 · Independent Capstone
                </Badge>
                <h3 className="font-display text-2xl font-bold uppercase">
                  Four-Week Real-World Engineering Capstone & Technical Defence
                </h3>
              </div>
              <Button
                variant="primary"
                onClick={() => openStudentPortal("/student/curriculum")}
              >
                Open Full 16-Week Explorer
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

          {/* Design Principles Strip */}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DESIGN_PRINCIPLES.slice(0, 4).map((p) => (
              <div
                key={p.code}
                className="border border-[#11110F]/35 bg-[#FAF7EE] p-4"
              >
                <div className="font-mono text-[11px] font-bold text-[#FF5722]">
                  PRINCIPLE {p.code}
                </div>
                <div className="mt-1 font-display text-sm font-bold uppercase">{p.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#585850]">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 SELECTION PROCESS — Mood: Concrete + Paper Cream */}
      <section id="selection" className="border-b-2 border-[#11110F] bg-[#D7D4CC]/55 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="05"
            label="Admissions & Screening"
            title="Screening-based selection for committed builders."
            kicker="Prior AI experience is not required — we screen for problem-solving clarity, consistency, and willingness to build."
            accent="blue"
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {SELECTION_STAGES.map((stage, idx) => (
              <Card
                key={stage.step}
                shadow={idx === 1 ? "orange" : "subtle"}
                borderWeight={idx === 1 ? "thick" : "thin"}
                tone={idx === 0 ? "cream" : idx === 1 ? "surface" : "sage"}
                className="flex flex-col justify-between"
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl font-bold text-[#11110F]/25">
                      {stage.step}
                    </span>
                    <Badge variant={idx === 1 ? "orange" : idx === 2 ? "blue" : "default"}>
                      {stage.badge}
                    </Badge>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold uppercase">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#585850]">{stage.summary}</p>
                  <ul className="mt-5 space-y-2 border-t border-[#11110F]/25 pt-4">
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

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-2 border-[#11110F] bg-[#FAF7EE] p-6 shadow-[4px_4px_0px_#11110F]">
            <div>
              <h3 className="font-display text-xl font-bold uppercase">
                Want to preview the diagnostic screening interface?
              </h3>
              <p className="mt-1 text-sm text-[#585850]">
                Try our interactive 10-question frontend screening demo in dark technical mode with
                countdown timer and question palette.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/apply">
                <Button variant="primary">Submit Application</Button>
              </Link>
              <Button
                variant="secondary"
                onClick={() => openStudentPortal("/student/screening")}
              >
                Launch Screening Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 06 IMPORTANT DATES — Mood: Warm Paper Cream & Organic Milestones */}
      <section id="dates" className="border-b-2 border-[#11110F] bg-[#FAF7EE] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="06"
            label="Cohort Calendar"
            title="Important Dates · Cohort 01."
            kicker="Configurable milestone timeline for applications, diagnostic screening, selection, and launch."
            accent="ochre"
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {COHORT_CONFIG.importantDates.map((item, idx) => (
              <div
                key={item.id}
                className={cn(
                  "flex flex-col justify-between border p-5",
                  item.status === "active"
                    ? "border-2 border-[#11110F] bg-[#FF5722] shadow-[4px_4px_0px_#11110F]"
                    : item.status === "completed"
                    ? "border-[#11110F]/35 bg-[#D8E0D2]"
                    : idx === 2
                    ? "border-[#11110F]/35 bg-[#B8C9D9]/65"
                    : "border-[#11110F]/35 bg-[#E6DCC5]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase">
                    <span>0{idx + 1}</span>
                    <Badge
                      variant={
                        item.status === "active"
                          ? "dark"
                          : item.status === "completed"
                          ? "techgreen"
                          : "outline"
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <div className="mt-4 font-mono text-sm font-extrabold uppercase text-[#11110F]">
                    {item.date}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold uppercase leading-tight">
                    {item.label}
                  </h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#2E302C]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 07 FAQ SECTION — Carbon (#090A09) & Graphite (#202321) */}
      <section
        id="faq"
        className="bg-grid-dark border-b-2 border-[#11110F] py-16 text-[#F3EEDF] lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeader
                index="07"
                label="FAQ"
                title="Questions before you apply?"
                kicker="Clear answers about eligibility, weekly structure, screening, and certification."
                dark
              />
              <div className="mt-8 border border-[#F3EEDF]/25 bg-[#202321] p-5">
                <div className="font-mono text-xs font-bold uppercase text-[#B8C9D9]">
                  Zero Gatekeeping · High Standards
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#F3EEDF]/75">
                  Need coordinator access or want to inspect the student experience immediately? Use
                  the role switcher at the top bar or jump straight into either dashboard below.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Button size="sm" variant="primary" onClick={() => openStudentPortal("/student")}>
                    Student Portal
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setRole("admin");
                      navigate("/admin");
                    }}
                  >
                    Coordinator Dashboard
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {LANDING_FAQS.map((faq, idx) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={cn(
                      "border transition-all",
                      isOpen
                        ? "border-2 border-[#F3EEDF] bg-[#F3EEDF] text-[#11110F] shadow-[5px_5px_0px_#FF5722]"
                        : "border-[#F3EEDF]/30 bg-[#202321] text-[#F3EEDF] hover:bg-[#343B36]/55"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={cn(
                            "font-mono text-xs font-bold",
                            isOpen ? "text-[#FF5722]" : "text-[#E6C96C]"
                          )}
                        >
                          0{idx + 1}
                        </span>
                        <span className="font-display text-base font-bold uppercase tracking-tight sm:text-lg">
                          {faq.question}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "grid h-8 w-8 shrink-0 place-items-center border border-current transition-transform",
                          isOpen && "rotate-45 border-[#11110F] bg-[#FF5722] text-[#11110F]"
                        )}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#11110F]/25 px-5 py-4 pl-14 text-sm leading-relaxed text-[#2E302C]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#090A09] py-12 text-[#F3EEDF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 border-b border-[#F3EEDF]/15 pb-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLockup dark />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F3EEDF]/70">
                Six-month Applied AI Engineering Cohort jointly organized by{" "}
                <span className="font-semibold text-[#FF5722]">NeuraCET</span> and the{" "}
                <span className="font-semibold text-[#B8C9D9]">CGPU Student Wing</span> at College
                of Engineering Trivandrum, Kerala.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="graphite">
                  <Users className="h-3 w-3" /> 35–40 Students
                </Badge>
                <Badge variant="graphite">
                  <Cpu className="h-3 w-3" /> 96 Guided Hrs + Capstone
                </Badge>
              </div>
            </div>

            <div className="md:col-span-3">
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#FF5722]">
                Portal Experiences
              </div>
              <ul className="mt-3 space-y-2 text-sm text-[#F3EEDF]/80">
                <li>
                  <Link to="/apply" className="hover:text-[#FF5722]">
                    Application Form
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openStudentPortal("/student")}
                    className="hover:text-[#FF5722]"
                  >
                    Student Dashboard
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openStudentPortal("/student/screening")}
                    className="hover:text-[#FF5722]"
                  >
                    Screening Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setRole("admin");
                      navigate("/admin");
                    }}
                    className="hover:text-[#B8C9D9]"
                  >
                    Coordinator Dashboard
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#B8C9D9]">
                Organizers & Connect
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <a
                  href="https://github.com/NeuraCET/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 border border-[#F3EEDF]/25 bg-[#202321] px-3 py-2 font-mono text-xs hover:border-[#FF5722] hover:text-[#FF5722]"
                >
                  <Github className="h-4 w-4" />
                  <span>NeuraCET GitHub</span>
                </a>
                <a
                  href="https://www.linkedin.com/in/neuracet/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 border border-[#F3EEDF]/25 bg-[#202321] px-3 py-2 font-mono text-xs hover:border-[#B8C9D9] hover:text-[#B8C9D9]"
                >
                  <Linkedin className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://neruacet.github.io"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 border border-[#F3EEDF]/25 bg-[#202321] px-3 py-2 font-mono text-xs hover:border-[#FF5722] hover:text-[#FF5722]"
                >
                  <Rocket className="h-4 w-4" />
                  <span>NeuraCET Web</span>
                </a>
                <a
                  href="mailto:neuracet@cet.ac.in"
                  className="flex items-center gap-2 border border-[#F3EEDF]/25 bg-[#202321] px-3 py-2 font-mono text-xs hover:border-[#B8C9D9] hover:text-[#B8C9D9]"
                >
                  <Mail className="h-4 w-4" />
                  <span>Contact Desk</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-3 font-mono text-[11px] uppercase tracking-wider text-[#F3EEDF]/60 sm:flex-row sm:items-center">
            <div>AI ACTIVATORS © 2026 · NEURACET × CGPU STUDENT WING · CET TRIVANDRUM</div>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1">
                <Code2 className="h-3.5 w-3.5 text-[#FF5722]" /> Frontend Prototype
              </span>
              <span className="inline-flex items-center gap-1">
                <Layers className="h-3.5 w-3.5 text-[#B8C9D9]" /> Mock Service Layer
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#A9C6B0]" /> No Backend Active
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
