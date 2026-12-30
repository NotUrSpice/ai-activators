import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  FolderGit2,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Rocket,
} from "lucide-react";
import { InteractiveAiLogoStage } from "@/components/common/AiActivatorsLogo";
import { Reveal } from "@/components/common/AnimatedPrimitives";
import { ModuleDetailDialog } from "@/components/common/ModuleDetailDialog";
import { ApplicationCountdown } from "@/components/interactive/ApplicationCountdown";
import CRTWarp from "@/components/interactive/CRTWarp";
import DodgeField from "@/components/interactive/DodgeField";
import DotGrid from "@/components/interactive/DotGrid";
import FluxLines from "@/components/interactive/FluxLines";
import Prism from "@/components/interactive/Prism";
import Scanner from "@/components/interactive/Scanner";
import ScrambledText from "@/components/interactive/ScrambledText";
import SlingButton from "@/components/interactive/SlingButton";
import {
  InteractiveCurriculumStage,
  ReactivePillarExplorer,
  ScrollChapter,
  ScrollKineticBridge,
  ScrollProgressRail,
} from "@/components/interactive/ScrollChoreography";
import TargetCursor from "@/components/interactive/TargetCursor";
import WarpText from "@/components/interactive/WarpText";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useApp } from "@/context/AppContext";
import { COHORT_CONFIG, LANDING_FAQS } from "@/data/cohortConfig";
import { INITIAL_MODULES } from "@/data/syllabus";
import { isSupabaseConfigured } from "@/lib/supabase";
import { applicationService } from "@/services/applicationService";
import type { Module, Project } from "@/types";
import { cn } from "@/utils/cn";

const ENABLE_PORTALS = import.meta.env.VITE_ENABLE_PORTALS === "true";

const BRANCHES = [
  "Computer Science & Engineering",
  "Electronics & Communication Engineering",
  "Electrical & Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Industrial Engineering",
  "Applied Electronics & Instrumentation",
  "Architecture",
  "Other",
];

const SEMESTERS = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"];

const PHASES_OVERVIEW = [
  {
    idx: "01",
    title: "Engineering foundations",
    weeks: "Weeks 1–2",
    desc: "Python projects, Git and GitHub, APIs, testing, and working with AI coding assistants.",
    module: INITIAL_MODULES[0],
  },
  {
    idx: "02",
    title: "Machine learning",
    weeks: "Weeks 3–4",
    desc: "Train and evaluate models with scikit-learn, then build neural networks in PyTorch.",
    module: INITIAL_MODULES[2],
  },
  {
    idx: "03",
    title: "Large language models",
    weeks: "Weeks 5–6",
    desc: "How LLMs work, and how to build apps with prompts, structured outputs, and tool calls.",
    module: INITIAL_MODULES[4],
  },
  {
    idx: "04",
    title: "Retrieval (RAG)",
    weeks: "Weeks 7–8",
    desc: "Ground model answers in your own documents using embeddings and vector search.",
    module: INITIAL_MODULES[6],
  },
  {
    idx: "05",
    title: "AI agents",
    weeks: "Weeks 9–11",
    desc: "Multi-step, tool-using agents with LangGraph and the Model Context Protocol (MCP).",
    module: INITIAL_MODULES[9],
  },
  {
    idx: "06",
    title: "Evaluation",
    weeks: "Week 12",
    desc: "Measure, debug, and improve AI systems with test datasets and tracing.",
    module: INITIAL_MODULES[11],
  },
  {
    idx: "07",
    title: "Production",
    weeks: "Weeks 13–14",
    desc: "Turn your work into a real service with FastAPI, Docker, and cloud deployment.",
    module: INITIAL_MODULES[12],
  },
  {
    idx: "08",
    title: "System design",
    weeks: "Weeks 15–16",
    desc: "Plan architecture and trade-offs, and prepare your capstone proposal.",
    module: INITIAL_MODULES[14],
  },
];

const SELECTION_TIMELINE = [
  {
    num: "01",
    tag: "Open Now",
    date: "By Thu, 14 Jan 2027",
    title: "Apply",
    desc: "Submit the short application form below.",
    current: true,
  },
  {
    num: "02",
    date: "Sat–Sun, 16–17 Jan",
    title: "Screening test",
    desc: "30-minute online test of logic, basic programming, and maths reasoning. No AI knowledge tested.",
    current: false,
  },
  {
    num: "03",
    date: "Mon, 18 Jan 2027",
    title: "Results",
    desc: "Selected students are notified by email and WhatsApp.",
    current: false,
  },
  {
    num: "04",
    date: "Wed, 20 Jan 2027",
    title: "Kickoff",
    desc: "Orientation, GitHub onboarding, and Week 1 begins.",
    current: false,
  },
];

const PAGE_CHAPTERS = [
  { id: "hero", code: "00", label: "Intro" },
  { id: "identity", code: "01", label: "Identity" },
  { id: "programme", code: "02", label: "Programme" },
  { id: "curriculum", code: "03", label: "Curriculum" },
  { id: "selection", code: "04", label: "Selection" },
  { id: "faq", code: "05", label: "FAQ" },
  { id: "apply", code: "06", label: "Apply" },
];

export function LandingPage() {
  const { setRole, refreshStudent, notify } = useApp();
  const navigate = useNavigate();

  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>(LANDING_FAQS[0].id);
  const [dodgeUnlocked, setDodgeUnlocked] = useState(false);
  const [dodgeCaught, setDodgeCaught] = useState(false);
  const [dodgePatience, setDodgePatience] = useState(() => 20 + Math.floor(Math.random() * 6));

  // Custom square dropdown state
  const [openDropdown, setOpenDropdown] = useState<"department" | "semester" | null>(null);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  // Inline registration form state
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    department: "",
    semester: "",
    motivation: "",
    experience: "",
    github: "",
    commit: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "done">("idle");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const openStudentPortal = (path = "/student") => {
    setRole("student");
    navigate(path);
  };

  const validateField = (key: keyof typeof form, val = form[key]): string => {
    if (key === "fullName" && String(val).trim().length < 2) return "Enter your full name.";
    if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(val).trim()))
      return "Enter a valid email address (e.g. name@cet.ac.in).";
    if (key === "phone" && String(val).replace(/\D/g, "").length < 10)
      return "Enter a valid 10-digit WhatsApp number.";
    if (key === "department" && !String(val)) return "Select your branch.";
    if (key === "semester" && !String(val)) return "Select your current semester.";
    if (key === "motivation" && String(val).trim().length < 30)
      return "Share at least two sentences (30+ characters).";
    if (
      key === "github" &&
      String(val).trim() &&
      !/^https?:\/\/(www\.)?github\.com\/[\w-]+\/?$/i.test(String(val).trim())
    ) {
      return "Use a full GitHub link (https://github.com/username).";
    }
    if (key === "commit" && !val)
      return "Please confirm you can commit for the full 20 weeks.";
    return "";
  };

  const handleFieldChange = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      const msg = validateField(key, value);
      setErrors((prev) => {
        const next = { ...prev };
        if (msg) next[key] = msg;
        else delete next[key];
        return next;
      });
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const keys: (keyof typeof form)[] = [
      "fullName",
      "email",
      "phone",
      "department",
      "semester",
      "motivation",
      "github",
      "commit",
    ];
    const nextErrors: Record<string, string> = {};
    keys.forEach((k) => {
      const msg = validateField(k);
      if (msg) nextErrors[k] = msg;
    });
    setErrors(nextErrors);

    const invalidCount = Object.keys(nextErrors).length;
    if (invalidCount > 0) {
      notify({
        title: `Fix ${invalidCount} highlighted field${invalidCount > 1 ? "s" : ""}`,
        description: "Check the form fields marked in red before submitting.",
        variant: "error",
      });
      return;
    }

    setSubmitState("loading");
    try {
      const created = await applicationService.submitApplication({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        college: "College of Engineering Trivandrum (CET)",
        department: form.department,
        semester: form.semester,
        githubUrl: form.github.trim() || "https://github.com/pending-setup",
        linkedinUrl: "https://linkedin.com/in/pending-setup",
        priorExperience:
          form.experience.trim() || "Complete beginner eager to learn.",
        motivation: form.motivation.trim(),
      });
      await refreshStudent();
      setSubmitState("done");

      const refCode = created.id.startsWith("AA-")
        ? created.id
        : `AA-${created.id.toUpperCase()}`;
      notify({
        title: `Application received · Ref ${refCode}`,
        description: isSupabaseConfigured
          ? "Saved securely to the AI Activators cohort database."
          : "Recorded locally on this device (connect Supabase env keys to persist remotely).",
        variant: "success",
      });

      window.setTimeout(() => {
        setSubmittedRef(refCode);
      }, 320);
    } catch (err) {
      setSubmitState("idle");
      notify({
        title: "Could not submit application",
        description:
          err instanceof Error ? err.message : "Please try again in a moment.",
        variant: "error",
      });
    }
  };

  return (
    <div className="overflow-x-clip pb-16 md:pb-0">
      <TargetCursor
        spinDuration={2}
        hoverDuration={0.2}
        size={36}
        cornerSize={12}
        thickness={3}
        padding={6}
        dotSize={4}
        cursorColor="#ffffff"
        cursorColorOnTarget="#ffffff"
        blendMode="difference"
        parallaxOn
        matchRadius
        showLabel
        clickEffect
        hideDefaultCursor
      />

      <ScrollProgressRail chapters={PAGE_CHAPTERS} />

      {/* ================= 00 OPENING STAGE (Orange CRTWarp strictly above AI Activators Logo) ================= */}
      <section
        id="hero"
        data-glow-theme="dark"
        className="relative flex min-h-[78svh] flex-col justify-between overflow-hidden border-b-2 border-[#0B0B09] bg-[#0b0b0c] py-12 text-[#F7F2E8] sm:min-h-[82svh] sm:py-16 lg:py-20"
      >
        <div
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        >
          <CRTWarp
            color="#FF5A1F"
            backgroundColor="#0b0b0c"
            mask="aperture"
            curvature={0.25}
            persistence={0.4}
            lightMode={false}
            speed={0.5}
            variation={0}
            waveAmplitude={0.3}
            waveFrequency={2.5}
            levels={3}
            columns={80}
            corners={0}
            scanlineStrength={0.6}
            scanlineFrequency={200}
            maskStrength={0.3}
            bloom={1.5}
            bloomRadius={1}
            rgbShift={0.003}
            noise={0.1}
            flicker={0.15}
            interference={0.2}
            vignette={0.3}
            brightness={1}
            intro
            mouseReact
            mouseStrength={0.5}
            changeOnClick
            dpr={2}
            paused={false}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0c]/75 via-[#0b0b0c]/55 to-[#0b0b0c]/90" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F7F2E8]/15 pb-4 font-mono text-[11px] font-bold uppercase tracking-widest text-[#F7F2E8]/80">
            <span className="border-l-2 border-[#FF5A1F] pl-3">
              NeuraCET × CGPU Student Wing · CET
            </span>
            <span className="text-[#FF5A1F]">{COHORT_CONFIG.batchCode} · Admissions Open</span>
          </div>

          <div className="my-auto max-w-4xl py-12 sm:py-16">
            <WarpText
              as="h1"
              text={"Zero to\nAI Engineering."}
              accentPhrase="AI Engineering."
              color="#F7F2E8"
              accentColor="#FF5A1F"
              warpStrength={0.08}
              warpScale={1.7}
              speed={0.55}
              lens="bulge"
              pointerInfluence={0.42}
              pointerStrength={0.38}
              refraction={0.018}
              chromatic={0.35}
              idleDrift={0.2}
              ripple
              clickRipple
              intro
              fontSize={96}
              fontWeight={800}
              letterSpacing="-0.055em"
              lineHeight={0.92}
              className="min-h-[150px] sm:min-h-[210px]"
            />

            <ScrambledText
              className="mt-7 max-w-xl text-base leading-relaxed text-[#F7F2E8]/80 sm:text-xl"
              effect="scramble"
              radius={20}
              strength={1}
              trail={1.95}
              duration={0.7}
              speed={1}
              scrambleChars=".:"
              scrambleColor="#FF5A1F"
              clickBurst
              intro
            >
              A mentored, build-first AI engineering cohort for{" "}
              <strong className="font-semibold text-[#F7F2E8]">CET students</strong> — moving
              from coding basics to evaluated, production systems.
            </ScrambledText>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#apply"
                className="cursor-target inline-flex"
                data-cursor-label="Apply"
              >
                <Button
                  size="lg"
                  variant="primary"
                  className="border-[#F7F2E8] shadow-[4px_4px_0px_#F7F2E8]"
                >
                  Apply now
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <a
                href="#curriculum"
                className="cursor-target inline-flex"
                data-cursor-label="Phases"
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="border-[#F7F2E8]/40 bg-transparent text-[#F7F2E8] shadow-none hover:border-[#F7F2E8] hover:bg-[#F7F2E8]/10"
                >
                  See curriculum
                </Button>
              </a>
              {ENABLE_PORTALS && (
                <button
                  type="button"
                  data-cursor-label="Portal"
                  onClick={() => openStudentPortal("/student")}
                  className="cursor-target px-2 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#F7F2E8]/80 underline decoration-[#FF5A1F] decoration-2 underline-offset-4 transition-colors hover:text-[#FF5A1F]"
                >
                  Student Portal →
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F7F2E8]/15 pt-4 font-mono text-[11px] font-bold uppercase tracking-widest text-[#F7F2E8]/60">
            <a
              href="#identity"
              data-cursor-label="Down"
              className="cursor-target inline-flex items-center gap-2 transition-colors hover:text-[#FF5A1F]"
            >
              <span>Scroll to discover</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#FF5A1F]" />
            </a>
            <span className="hidden sm:inline">35–40 Seats · 20 Weeks · Any CET Branch</span>
          </div>
        </div>
      </section>

      <ScrollKineticBridge text="AI ACTIVATORS · NEURACET × CGPU CET · 20 WEEKS BUILD COHORT · SCREENING OPEN" />

      {/* ================= COUNTDOWN & SLING CTA (Cream Bridge before Identity) ================= */}
      <ScrollChapter
        id="countdown"
        theme="light"
        className="border-b border-[#0B0B09]/15 bg-[#F3EFE2] py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto w-full max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <ApplicationCountdown variant="cream" className="text-left" />

          <div className="mt-10 flex justify-center">
            <SlingButton
              onSend={() =>
                document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" })
              }
              padColor="#f5f5f5"
              iconColor="#18181b"
              accentColor="#f5f5f5"
              wellColor="#27272a"
              bandColor="#52525b"
              size={56}
              strokeWidth={4}
              armAt={60}
              maxPull={300}
              launchSpeed={2800}
              recoil={0.25}
              flight={120}
              particles={28}
              spread={90}
              axis="any"
              tapSends
              disabled={false}
              label="Apply Now · Pull & release (or tap)"
            />
          </div>
        </div>
      </ScrollChapter>

      {/* ================= 01 SHIFTED AI ACTIVATORS LOGO STAGE (Heavy Breathing Space) ================= */}
      <ScrollChapter
        id="identity"
        theme="light"
        className="flex min-h-[86svh] items-center bg-[#F3EFE2] py-20 sm:py-28 lg:py-36"
      >
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#B23C0C]">
            <span className="inline-flex items-center gap-2.5">
              <span className="h-2 w-2 bg-[#FF5A1F]" />
              <span>01 · The Identity</span>
            </span>
          </div>

          <div className="mt-6 flex justify-center sm:mt-8">
            <div className="cursor-target w-full max-w-3xl" data-cursor-label="Drag">
              <InteractiveAiLogoStage
                onActivate={(count) => {
                  if (count === 1) {
                    notify({
                      title: "AI Activators Signal Active",
                      description: "Drag or tap across the mark to distort the grid.",
                      variant: "info",
                    });
                  }
                  if (count >= 15 && !dodgeUnlocked) {
                    setDodgeUnlocked(true);
                    notify({
                      title: "Secret Dodge Field Unlocked",
                      description: `Catch the signal below (${dodgePatience} dodges before it yields).`,
                      variant: "success",
                    });
                  }
                }}
              />
            </div>
          </div>

          {dodgeUnlocked && (
            <div className="mx-auto mt-8 max-w-3xl border-2 border-[#0B0B09] bg-[#FBF9F3] p-4 shadow-[6px_6px_0px_#FF5A1F] sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                <span className="inline-flex items-center gap-2 text-[#B23C0C]">
                  <span className="h-2 w-2 bg-[#FF5A1F]" />
                  <span>01B · Hidden Signal Sandbox</span>
                </span>
                <span className="text-[#4A473F]">
                  {dodgeCaught
                    ? "Signal Caught — Fast Reflexes"
                    : "Click / Hover the Target"}
                </span>
              </div>

              <DodgeField
                inkColor="#0B0B09"
                contrastColor="#F3EFE2"
                fieldHeight={220}
                reach={72}
                radius={120}
                falloff={2}
                fleeDuration={130}
                returnDuration={620}
                returnBounce={0.1}
                axis="both"
                wall="clamp"
                patience={dodgePatience}
                onCatch={() => {
                  setDodgeCaught(true);
                  notify({
                    title: "Signal Caught!",
                    description: "You outsmarted the evasion loop. Ready to apply?",
                    variant: "success",
                  });
                }}
                onReset={() => {
                  setDodgeCaught(false);
                  setDodgePatience(20 + Math.floor(Math.random() * 6));
                }}
              >
                {({ dodges, gave, caught }) => (
                  <button
                    type="button"
                    data-cursor-label={caught ? "Jump" : gave ? "Catch" : "Miss"}
                    onClick={() => {
                      if (caught) {
                        document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className={cn(
                      "cursor-target border-2 border-[#0B0B09] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_#0B0B09] transition-colors",
                      caught
                        ? "bg-[#146C43] text-[#F7F2E8]"
                        : gave
                          ? "bg-[#FF5A1F] text-[#0B0B09]"
                          : dodges > 0
                            ? "bg-[#0B0B09] text-[#F7F2E8]"
                            : "bg-[#FBF9F3] text-[#0B0B09]"
                    )}
                  >
                    {caught
                      ? "Caught! Jump to Apply →"
                      : gave
                        ? "Okay, okay — catch me"
                        : dodges > 0
                          ? `Nope ×${dodges}`
                          : "Catch me"}
                  </button>
                )}
              </DodgeField>
            </div>
          )}

          <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-[#0B0B09]/20 pt-8 sm:grid-cols-4 sm:gap-8">
            <div>
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#68645A]">
                Duration
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-[#0B0B09]">
                20 Weeks
                <span className="mt-1 block font-sans text-xs font-medium text-[#4A473F]">
                  16 guided + 4 capstone
                </span>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#68645A]">
                Cohort Intake
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-[#0B0B09]">
                35–40 Seats
                <span className="mt-1 block font-sans text-xs font-medium text-[#4A473F]">
                  Screening-selected
                </span>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#68645A]">
                Commitment
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-[#0B0B09]">
                3 Hrs / Wk
                <span className="mt-1 block font-sans text-xs font-medium text-[#4A473F]">
                  1h theory + 2h lab
                </span>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B23C0C]">
                Deadline
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-[#B23C0C]">
                14 Jan 2027
                <span className="mt-1 block font-sans text-xs font-medium text-[#4A473F]">
                  Any CET branch
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </ScrollChapter>

      <ScrollKineticBridge dark text="ZERO TO AI ENGINEERING · BUILD SYSTEMS · UNDERSTAND INTERNALS" />

      {/* ================= 02 THE PROGRAMME (Blue FluxLines + Dark Editorial Pillars) ================= */}
      <ScrollChapter
        id="programme"
        theme="dark"
        className="relative overflow-hidden border-y-2 border-[#0B0B09] bg-[#090A09] py-24 text-[#F7F2E8] sm:py-32 lg:py-40"
      >
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <FluxLines
            colors={["#233172", "#3b82f6", "#ffffff"]}
            glow={2}
            rimWidth={0.2}
            lineWidth={1}
            flowDirection="down"
            mouseInteraction
            clickSwirl
            speed={0.5}
            scale={1.6}
            turbulence={1}
            fluidity={0.1}
            sharpness={2.5}
            shimmer={1.5}
            mouseStrength={1}
            mouseRadius={0.35}
            intro
            lightMode={false}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#090A09]/70 via-[#090A09]/45 to-[#090A09]/75" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end lg:mb-20">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                <span className="h-2 w-2 bg-[#FF5A1F]" />
                <span>02 · The Programme</span>
              </div>
              <WarpText
                as="h2"
                text={"Learn AI\nby building it."}
                color="#F7F2E8"
                warpStrength={0.08}
                warpScale={1.7}
                speed={0.55}
                lens="bulge"
                pointerInfluence={0.42}
                pointerStrength={0.38}
                refraction={0.018}
                chromatic={0.35}
                idleDrift={0.2}
                ripple
                clickRipple
                intro
                fontSize={68}
                fontWeight={800}
                letterSpacing="-0.045em"
                lineHeight={0.94}
                className="mt-4 min-h-[115px] sm:min-h-[145px]"
              />
            </div>
            <ScrambledText
              className="max-w-md text-base leading-relaxed text-[#F7F2E8]/70"
              effect="scramble"
              radius={20}
              strength={1}
              trail={1.95}
              duration={0.7}
              speed={1}
              scrambleChars=".:"
              scrambleColor="#FF5A1F"
              clickBurst
              intro
            >
              Using an AI tool and engineering one are fundamentally different disciplines. Hover or
              tap each commitment below to explore how the studio runs.
            </ScrambledText>
          </div>

          <ReactivePillarExplorer />
        </div>
      </ScrollChapter>

      <ScrollKineticBridge dark text="EIGHT PHASES · PYTORCH · RAG · AI AGENTS · EVALUATION · FASTAPI DEPLOYMENT" />

      {/* ================= 03 CURRICULUM (Scanner Backdrop + Scroll-Driven 8 Phases) ================= */}
      <section
        id="curriculum"
        data-glow-theme="dark"
        className="relative overflow-x-clip border-b border-[#F7F2E8]/15 bg-[#090A09] py-20 text-[#F7F2E8] sm:py-28 lg:py-32"
      >
        {/* Viewport-pinned Scanner stays crisp while scrolling through 340vh phase track */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        >
          <div className="sticky top-0 h-screen w-full overflow-hidden">
            <Scanner
              color1="#5227FF"
              color2="#FF9FFC"
              color3="#FFFFFF"
              speed={0.5}
              sweepSpeed={0.25}
              sweepWidth={1.6}
              trail={0.5}
              ripple={0.22}
              bandDensity={11}
              glow={0.6}
              scanDirection="vertical"
              colorSpread={0.7}
              scanline
              scanlineIntensity={0.5}
              mouseInteraction
              clickEffect="ping"
              reverse={false}
              scale={1.5}
              frequency={2}
              lineWidth={1.2}
              brightness={1}
              vignette={0.3}
              grain
              grainIntensity={0.04}
              opacity={1}
              mouseMode="repel"
              mouseRadius={0.5}
              mouseStrength={0.7}
              intro
              lightMode={false}
            />
            <div className="absolute inset-0 bg-[#090A09]/55" />
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end lg:mb-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#FF9FFC]">
                <span className="h-2 w-2 bg-[#FF9FFC]" />
                <span>03 · Curriculum</span>
              </div>
              <WarpText
                as="h2"
                text={"Eight phases,\none clear path."}
                color="#F7F2E8"
                warpStrength={0.08}
                warpScale={1.7}
                speed={0.55}
                lens="bulge"
                pointerInfluence={0.42}
                pointerStrength={0.38}
                refraction={0.018}
                chromatic={0.35}
                idleDrift={0.2}
                ripple
                clickRipple
                intro
                fontSize={68}
                fontWeight={800}
                letterSpacing="-0.045em"
                lineHeight={0.94}
                className="mt-4 min-h-[115px] sm:min-h-[145px]"
              />
            </div>
            <ScrambledText
              className="max-w-sm text-sm leading-relaxed text-[#F7F2E8]/75 sm:text-base"
              effect="scramble"
              radius={20}
              strength={1}
              trail={1.95}
              duration={0.7}
              speed={1}
              scrambleChars=".:"
              scrambleColor="#FF5A1F"
              clickBurst
              intro
            >
              Keep scrolling to step through all eight phases, from engineering foundations to system design.
            </ScrambledText>
          </div>

          <InteractiveCurriculumStage
            dark
            phases={PHASES_OVERVIEW}
            onInspectModule={(mod) => setActiveModule(mod)}
            onOpenExplorer={
              ENABLE_PORTALS ? () => openStudentPortal("/student/curriculum") : undefined
            }
          />

          {/* Quiet Editorial Capstone Row */}
          <div
            id="capstone-summary"
            className="mt-16 flex flex-col justify-between gap-6 border-t-2 border-[#F7F2E8]/25 pt-8 md:flex-row md:items-end"
          >
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#FF9FFC]">
                Independent Capstone · Weeks 17–20
              </div>
              <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#F7F2E8] sm:text-3xl">
                Build, evaluate, and defend your own AI system.
              </h3>
            </div>
            <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#F7F2E8]/65">
              Final 4 Weeks · Demo Day
            </div>
          </div>

          <ModuleDetailDialog module={activeModule} onClose={() => setActiveModule(null)} />

          <Dialog
            open={Boolean(activeProject)}
            onClose={() => setActiveProject(null)}
            title={activeProject?.title ?? ""}
            subtitle={
              activeProject ? `${activeProject.category} · ${activeProject.phaseTag}` : undefined
            }
          >
            {activeProject && (
              <div className="space-y-4">
                <div className="font-mono text-xs font-bold uppercase text-[#2457FF]">
                  {activeProject.tagline}
                </div>
                <p className="text-sm leading-relaxed text-[#2E302C]">
                  {activeProject.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeProject.techStack.map((t) => (
                    <Badge key={t} variant="beige">
                      {t}
                    </Badge>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 border-t border-[#11110F]/20 pt-4">
                  <a href={activeProject.githubUrl} target="_blank" rel="noreferrer">
                    <Button variant="dark" size="sm">
                      <FolderGit2 className="h-4 w-4" />
                      GitHub Repo
                    </Button>
                  </a>
                  {activeProject.demoUrl && (
                    <a href={activeProject.demoUrl} target="_blank" rel="noreferrer">
                      <Button variant="primary" size="sm">
                        Live Demo <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            )}
          </Dialog>
        </div>
      </section>

      <ScrollKineticBridge dark text="OPEN TO ALL CET BRANCHES · NO PRIOR AI REQUIRED · MERIT SCREENING" />

      {/* ================= 04 SELECTION TIMELINE (Scanner Backdrop) ================= */}
      <ScrollChapter
        id="selection"
        theme="dark"
        className="relative overflow-hidden bg-[#090A09] py-24 text-[#F7F2E8] sm:py-32 lg:py-40"
      >
        <div
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        >
          <Scanner
            color1="#5227FF"
            color2="#FF9FFC"
            color3="#FFFFFF"
            speed={0.5}
            sweepSpeed={0.25}
            sweepWidth={1.6}
            trail={0.5}
            ripple={0.22}
            bandDensity={11}
            glow={0.6}
            scanDirection="vertical"
            colorSpread={0.7}
            scanline
            scanlineIntensity={0.5}
            mouseInteraction
            clickEffect="ping"
            reverse={false}
            scale={1.5}
            frequency={2}
            lineWidth={1.2}
            brightness={1}
            vignette={0.3}
            grain
            grainIntensity={0.04}
            opacity={1}
            mouseMode="repel"
            mouseRadius={0.5}
            mouseStrength={0.7}
            intro
            lightMode={false}
          />
          <div className="absolute inset-0 bg-[#090A09]/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#FF9FFC]">
              <span className="h-2 w-2 bg-[#FF9FFC]" />
              <span>04 · Selection</span>
            </div>
            <WarpText
              as="h2"
              text="How to get in."
              color="#F7F2E8"
              warpStrength={0.08}
              warpScale={1.7}
              speed={0.55}
              lens="bulge"
              pointerInfluence={0.42}
              pointerStrength={0.38}
              refraction={0.018}
              chromatic={0.35}
              idleDrift={0.2}
              ripple
              clickRipple
              intro
              fontSize={68}
              fontWeight={800}
              letterSpacing="-0.045em"
              lineHeight={0.95}
              className="mt-4 min-h-[72px] sm:min-h-[84px]"
            />
            <ScrambledText
              className="mt-4 text-base text-[#F7F2E8]/75 sm:text-lg"
              effect="scramble"
              radius={20}
              strength={1}
              trail={1.95}
              duration={0.7}
              speed={1}
              scrambleChars=".:"
              scrambleColor="#FF5A1F"
              clickBurst
              intro
            >
              We select for curiosity and clear thinking, not prior credentials.
            </ScrambledText>
          </div>

          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SELECTION_TIMELINE.map((step, idx) => (
              <Reveal key={step.num} delayMs={idx * 70}>
                <li
                  className={cn(
                    "h-full bg-[#111215]/85 p-7 backdrop-blur-sm",
                    step.current
                      ? "border-2 border-[#FF5A1F] shadow-[6px_6px_0px_#5227FF]"
                      : "border border-[#F7F2E8]/20"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "grid h-8 w-8 place-items-center border-[1.5px] font-mono text-xs font-bold",
                        step.current
                          ? "border-[#FF5A1F] bg-[#FF5A1F] text-[#0B0B09]"
                          : "border-[#F7F2E8]/35 text-[#F7F2E8]"
                      )}
                    >
                      {step.num}
                    </span>
                    {step.tag && (
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#FF9FFC]">
                        {step.tag}
                      </span>
                    )}
                  </div>
                  <div className="mt-5 font-mono text-xs font-bold text-[#F7F2E8]/60">
                    {step.date}
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-extrabold text-[#F7F2E8]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#F7F2E8]/75">
                    {step.desc}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </ScrollChapter>

      <ScrollKineticBridge dark text="DEADLINE 14 JAN 2027 · SCREENING TEST 16–17 JAN · RESULTS 18 JAN · KICKOFF 20 JAN" />

      {/* ================= 05 FAQ (DotGrid Interactive Backdrop) ================= */}
      <section
        id="faq"
        data-glow-theme="dark"
        className="relative overflow-x-clip bg-[#0B0A0F] py-24 text-[#F7F2E8] sm:py-32 lg:py-40"
      >
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <DotGrid
            baseColor="#3a3446"
            activeColor="#ffffff"
            shape="circle"
            dotSize={5}
            gap={18}
            proximity={140}
            strength={1}
            bounce={0.6}
            tension={0.4}
            returnDuration={0.8}
            shockRadius={320}
            shockStrength={5}
            swell={0.8}
            stretch={0.5}
            glow={0.5}
            fade={0}
            intro
            opacity={1}
            mouseInteraction
            clickShock
          />
          <div className="absolute inset-0 bg-[#0B0A0F]/45" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
              <div className="inline-flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                <span className="h-2 w-2 bg-[#FF5A1F]" />
                <span>05 · FAQ</span>
              </div>
              <WarpText
                as="h2"
                text={"Common\nquestions."}
                color="#F7F2E8"
                warpStrength={0.08}
                warpScale={1.7}
                speed={0.55}
                lens="bulge"
                pointerInfluence={0.42}
                pointerStrength={0.38}
                refraction={0.018}
                chromatic={0.35}
                idleDrift={0.2}
                ripple
                clickRipple
                intro
                fontSize={64}
                fontWeight={800}
                letterSpacing="-0.045em"
                lineHeight={0.94}
                className="mt-4 min-h-[115px] sm:min-h-[135px]"
              />
              <ScrambledText
                className="mt-4 text-base text-[#F7F2E8]/75"
                effect="scramble"
                radius={20}
                strength={1}
                trail={1.95}
                duration={0.7}
                speed={1}
                scrambleChars=".:"
                scrambleColor="#FF5A1F"
                clickBurst
                intro
              >
                Still unsure? Write to{" "}
                <a
                  href="mailto:neuracet26@gmail.com"
                  className="text-[#FF5A1F] underline decoration-1 underline-offset-4 hover:text-[#F7F2E8]"
                >
                  neuracet26@gmail.com
                </a>
                .
              </ScrambledText>
            </div>

            <div className="border-t-[1.5px] border-[#F7F2E8]/30 lg:col-span-7">
              {LANDING_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="border-b border-[#F7F2E8]/15">
                    <button
                      type="button"
                      data-cursor-label="Toggle"
                      onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                      aria-expanded={isOpen}
                      className="cursor-target flex w-full items-center justify-between gap-4 py-5 text-left font-display text-lg font-bold tracking-tight text-[#F7F2E8] transition-colors hover:text-[#FF5A1F]"
                    >
                      <span>{faq.question}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "relative h-7 w-7 shrink-0 border-[1.5px] transition-transform duration-200",
                          isOpen
                            ? "rotate-45 border-[#FF5A1F] bg-[#FF5A1F]"
                            : "border-[#F7F2E8]/35 bg-[#16151C]"
                        )}
                      >
                        <span
                          className={cn(
                            "absolute left-1/2 top-1/2 h-[2px] w-3 -translate-x-1/2 -translate-y-1/2",
                            isOpen ? "bg-[#0B0B09]" : "bg-[#F7F2E8]"
                          )}
                        />
                        <span
                          className={cn(
                            "absolute left-1/2 top-1/2 h-3 w-[2px] -translate-x-1/2 -translate-y-1/2",
                            isOpen ? "bg-[#0B0B09]" : "bg-[#F7F2E8]"
                          )}
                        />
                      </span>
                    </button>
                    <div
                      className={cn(
                        "grid transition-all duration-200 ease-out",
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-5 pr-8 text-base leading-relaxed text-[#F7F2E8]/75">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <ScrollKineticBridge dark text="35–40 SEATS · MENTOR REVIEWED · BUILD & DEPLOY · DEMO DAY" />

      {/* ================= 06 BUILT-IN APPLICATION FORM (#apply + Prism Backdrop) ================= */}
      <ScrollChapter
        id="apply"
        theme="dark"
        className="relative overflow-hidden bg-[#0B0B09] py-24 text-[#F7F2E8] sm:py-32 lg:py-40"
      >
        <div
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        >
          <Prism
            animationType="rotate"
            timeScale={0.5}
            height={3.5}
            baseWidth={5.5}
            scale={3.6}
            hueShift={0}
            colorFrequency={1}
            glow={1}
            colors={[]}
            saturation={1.5}
            noise={0}
            interactive
            hoverStrength={2}
            inertia={0.05}
            intro
            resolution={0.5}
            lightMode={false}
          />
          <div className="absolute inset-0 bg-[#0B0B09]/45" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                <span className="h-2 w-2 bg-[#FF5A1F]" />
                <span>06 · Apply</span>
              </div>
              <WarpText
                as="h2"
                text={"Apply to\nAI Activators."}
                accentPhrase="AI Activators."
                color="#F7F2E8"
                accentColor="#FF5A1F"
                warpStrength={0.08}
                warpScale={1.7}
                speed={0.55}
                lens="bulge"
                pointerInfluence={0.42}
                pointerStrength={0.38}
                refraction={0.018}
                chromatic={0.35}
                idleDrift={0.2}
                ripple
                clickRipple
                intro
                fontSize={62}
                fontWeight={800}
                letterSpacing="-0.045em"
                lineHeight={0.94}
                className="mt-4 min-h-[115px] sm:min-h-[138px]"
              />
              <ScrambledText
                className="mt-3 text-base leading-relaxed text-[#F7F2E8]/75"
                effect="scramble"
                radius={20}
                strength={1}
                trail={1.95}
                duration={0.7}
                speed={1}
                scrambleChars=".:"
                scrambleColor="#FF5A1F"
                clickBurst
                intro
              >
                One short form. Screening test details will be sent to your email and WhatsApp
                on or before 15 Jan 2027.
              </ScrambledText>

              <ul className="mt-7 space-y-2.5 border-t border-[#F7F2E8]/20 pt-5 font-mono text-xs text-[#F7F2E8]/75">
                {[
                  "OPEN TO ALL CET UNDERGRADUATE BRANCHES",
                  "NO GITHUB PORTFOLIO REQUIRED",
                  "FREE TO APPLY",
                ].map((bullet) => (
                  <li key={bullet} className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 bg-[#FF5A1F]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              ref={dropdownContainerRef}
              className="border-2 border-[#F7F2E8] bg-[#F3EFE2] p-6 text-[#0B0B09] shadow-[7px_7px_0px_#FF5A1F] sm:p-9 lg:col-span-7"
            >
              {submittedRef ? (
                <div role="status" aria-live="polite" className="space-y-4">
                  <div className="grid h-12 w-12 place-items-center border-2 border-[#0B0B09] bg-[#E3F4EA] text-[#146C43]">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-3xl font-extrabold">Application received.</h3>
                  <p className="text-[#4A473F]">
                    Thanks, <strong>{form.fullName.trim().split(/\s+/)[0]}</strong>. Your
                    registration for AI Activators{" "}
                    {isSupabaseConfigured
                      ? "has been saved to our database."
                      : "has been recorded."}
                  </p>
                  <div className="border border-[#0B0B09]/20 bg-[#FBF9F3] p-4 text-sm">
                    <strong className="block font-display text-base">What happens next</strong>
                    Screening test details will reach {form.email} on or before 15 Jan 2027.
                  </div>
                  <div className="font-mono text-xs font-bold text-[#68645A]">
                    Reference: {submittedRef}
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    {ENABLE_PORTALS && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => openStudentPortal("/student/screening")}
                      >
                        Try Screening Demo →
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSubmittedRef(null);
                        setSubmitState("idle");
                      }}
                    >
                      Submit Another
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={(e) => void handleFormSubmit(e)} noValidate>
                  <div>
                    <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#68645A]">
                      01 · About You
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="apply-fullName"
                          className="mb-1.5 block text-sm font-semibold"
                        >
                          Full name
                        </label>
                        <input
                          id="apply-fullName"
                          type="text"
                          value={form.fullName}
                          onChange={(e) => handleFieldChange("fullName", e.target.value)}
                          onBlur={() =>
                            setErrors((p) => ({
                              ...p,
                              fullName: validateField("fullName"),
                            }))
                          }
                          className="h-11 w-full border-[1.5px] border-[#0B0B09]/30 bg-[#FBF9F3] px-3 text-base focus:border-[#0B0B09] focus:shadow-[3px_3px_0px_#FF5A1F] focus:outline-none"
                        />
                        {errors.fullName && (
                          <p className="mt-1 font-mono text-xs font-semibold text-[#B42318]">
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="apply-email"
                          className="mb-1.5 block text-sm font-semibold"
                        >
                          Email
                        </label>
                        <input
                          id="apply-email"
                          type="email"
                          placeholder="name@cet.ac.in"
                          value={form.email}
                          onChange={(e) => handleFieldChange("email", e.target.value)}
                          onBlur={() =>
                            setErrors((p) => ({ ...p, email: validateField("email") }))
                          }
                          className="h-11 w-full border-[1.5px] border-[#0B0B09]/30 bg-[#FBF9F3] px-3 text-base focus:border-[#0B0B09] focus:shadow-[3px_3px_0px_#FF5A1F] focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1 font-mono text-xs font-semibold text-[#B42318]">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="apply-phone"
                          className="mb-1.5 block text-sm font-semibold"
                        >
                          WhatsApp number
                        </label>
                        <input
                          id="apply-phone"
                          type="tel"
                          placeholder="+91 98470 00000"
                          value={form.phone}
                          onChange={(e) => handleFieldChange("phone", e.target.value)}
                          onBlur={() =>
                            setErrors((p) => ({ ...p, phone: validateField("phone") }))
                          }
                          className="h-11 w-full border-[1.5px] border-[#0B0B09]/30 bg-[#FBF9F3] px-3 text-base focus:border-[#0B0B09] focus:shadow-[3px_3px_0px_#FF5A1F] focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 font-mono text-xs font-semibold text-[#B42318]">
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      {/* Custom Square Dropdown: Branch */}
                      <div className="relative">
                        <span className="mb-1.5 block text-sm font-semibold">Branch</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenDropdown((d) => (d === "department" ? null : "department"));
                          }}
                          aria-expanded={openDropdown === "department"}
                          className={cn(
                            "flex h-11 w-full items-center justify-between border-[1.5px] border-[#0B0B09]/30 bg-[#FBF9F3] px-3 text-left text-sm",
                            !form.department && "text-[#8F8A7E]",
                            openDropdown === "department" &&
                              "border-[#0B0B09] shadow-[3px_3px_0px_#FF5A1F]"
                          )}
                        >
                          <span className="truncate">{form.department || "Select branch"}</span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 shrink-0 transition-transform",
                              openDropdown === "department" && "rotate-180"
                            )}
                          />
                        </button>
                        {openDropdown === "department" && (
                          <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-40 max-h-56 overflow-y-auto border-2 border-[#0B0B09] bg-[#FBF9F3] shadow-[4px_4px_0px_#0B0B09]">
                            {BRANCHES.map((branch) => (
                              <button
                                key={branch}
                                type="button"
                                onClick={() => {
                                  handleFieldChange("department", branch);
                                  setOpenDropdown(null);
                                }}
                                className={cn(
                                  "flex w-full items-center justify-between border-b border-[#0B0B09]/10 px-3 py-2.5 text-left text-sm last:border-b-0 hover:bg-[#E8E2D2]",
                                  form.department === branch && "bg-[#FDE4D8] font-semibold"
                                )}
                              >
                                <span>{branch}</span>
                                {form.department === branch && <Check className="h-3.5 w-3.5" />}
                              </button>
                            ))}
                          </div>
                        )}
                        {errors.department && (
                          <p className="mt-1 font-mono text-xs font-semibold text-[#B42318]">
                            {errors.department}
                          </p>
                        )}
                      </div>

                      {/* Custom Square Dropdown: Semester */}
                      <div className="relative">
                        <span className="mb-1.5 block text-sm font-semibold">
                          Current semester
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenDropdown((d) => (d === "semester" ? null : "semester"));
                          }}
                          aria-expanded={openDropdown === "semester"}
                          className={cn(
                            "flex h-11 w-full items-center justify-between border-[1.5px] border-[#0B0B09]/30 bg-[#FBF9F3] px-3 text-left text-sm",
                            !form.semester && "text-[#8F8A7E]",
                            openDropdown === "semester" &&
                              "border-[#0B0B09] shadow-[3px_3px_0px_#FF5A1F]"
                          )}
                        >
                          <span>{form.semester || "Select semester"}</span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 shrink-0 transition-transform",
                              openDropdown === "semester" && "rotate-180"
                            )}
                          />
                        </button>
                        {openDropdown === "semester" && (
                          <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-40 max-h-56 overflow-y-auto border-2 border-[#0B0B09] bg-[#FBF9F3] shadow-[4px_4px_0px_#0B0B09]">
                            {SEMESTERS.map((sem) => (
                              <button
                                key={sem}
                                type="button"
                                onClick={() => {
                                  handleFieldChange("semester", sem);
                                  setOpenDropdown(null);
                                }}
                                className={cn(
                                  "flex w-full items-center justify-between border-b border-[#0B0B09]/10 px-3 py-2.5 text-left text-sm last:border-b-0 hover:bg-[#E8E2D2]",
                                  form.semester === sem && "bg-[#FDE4D8] font-semibold"
                                )}
                              >
                                <span>{sem}</span>
                                {form.semester === sem && <Check className="h-3.5 w-3.5" />}
                              </button>
                            ))}
                          </div>
                        )}
                        {errors.semester && (
                          <p className="mt-1 font-mono text-xs font-semibold text-[#B42318]">
                            {errors.semester}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 border-t border-[#0B0B09]/15 pt-6">
                    <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#68645A]">
                      02 · Background
                    </div>
                    <div className="mt-4 space-y-4">
                      <div>
                        <label
                          htmlFor="apply-motivation"
                          className="mb-1.5 block text-sm font-semibold"
                        >
                          Why do you want to join?
                        </label>
                        <textarea
                          id="apply-motivation"
                          value={form.motivation}
                          onChange={(e) => handleFieldChange("motivation", e.target.value)}
                          onBlur={() =>
                            setErrors((p) => ({
                              ...p,
                              motivation: validateField("motivation"),
                            }))
                          }
                          className="min-h-[104px] w-full border-[1.5px] border-[#0B0B09]/30 bg-[#FBF9F3] p-3 text-base focus:border-[#0B0B09] focus:shadow-[3px_3px_0px_#FF5A1F] focus:outline-none"
                        />
                        <span className="mt-1 block text-xs text-[#68645A]">
                          Two or three sentences on what you want to build or learn.
                        </span>
                        {errors.motivation && (
                          <p className="mt-1 font-mono text-xs font-semibold text-[#B42318]">
                            {errors.motivation}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="apply-exp"
                          className="mb-1.5 block text-sm font-semibold"
                        >
                          Coding experience{" "}
                          <span className="font-normal text-[#68645A]">(optional)</span>
                        </label>
                        <textarea
                          id="apply-exp"
                          placeholder='Courses, projects, or languages you have tried. "Complete beginner" is completely fine.'
                          value={form.experience}
                          onChange={(e) => handleFieldChange("experience", e.target.value)}
                          className="min-h-[84px] w-full border-[1.5px] border-[#0B0B09]/30 bg-[#FBF9F3] p-3 text-base focus:border-[#0B0B09] focus:shadow-[3px_3px_0px_#FF5A1F] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="apply-github"
                          className="mb-1.5 block text-sm font-semibold"
                        >
                          GitHub profile{" "}
                          <span className="font-normal text-[#68645A]">(optional)</span>
                        </label>
                        <input
                          id="apply-github"
                          type="url"
                          placeholder="https://github.com/username"
                          value={form.github}
                          onChange={(e) => handleFieldChange("github", e.target.value)}
                          onBlur={() =>
                            setErrors((p) => ({ ...p, github: validateField("github") }))
                          }
                          className="h-11 w-full border-[1.5px] border-[#0B0B09]/30 bg-[#FBF9F3] px-3 text-base focus:border-[#0B0B09] focus:shadow-[3px_3px_0px_#FF5A1F] focus:outline-none"
                        />
                        {errors.github && (
                          <p className="mt-1 font-mono text-xs font-semibold text-[#B42318]">
                            {errors.github}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Animated Checkmark Draw */}
                    <label className="mt-5 flex cursor-pointer items-start gap-3 border-[1.5px] border-[#0B0B09]/20 bg-[#FBF9F3] p-3.5 text-sm hover:border-[#0B0B09]/50">
                      <input
                        type="checkbox"
                        checked={form.commit}
                        onChange={(e) => handleFieldChange("commit", e.target.checked)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center border-2 border-[#0B0B09] transition-colors",
                          form.commit ? "bg-[#FF5A1F]" : "bg-[#F3EFE2]"
                        )}
                      >
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                          <path
                            d="M3 8.5L6.5 12L13 4.5"
                            stroke="#0B0B09"
                            strokeWidth="2.5"
                            strokeLinecap="square"
                            style={{
                              strokeDasharray: 24,
                              strokeDashoffset: form.commit ? 0 : 24,
                              transition: "stroke-dashoffset 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                            }}
                          />
                        </svg>
                      </span>
                      <span>
                        I can commit to weekly sessions and projects for the full 20 weeks.
                      </span>
                    </label>
                    {errors.commit && (
                      <p className="mt-1.5 font-mono text-xs font-semibold text-[#B42318]">
                        {errors.commit}
                      </p>
                    )}
                  </div>

                  {/* Button-to-Progress Morph */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={submitState === "loading"}
                      data-cursor="OPEN"
                      className={cn(
                        "relative inline-flex min-h-[48px] items-center justify-center gap-2.5 border-2 border-[#0B0B09] px-6 font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_#0B0B09] transition-all",
                        submitState === "done"
                          ? "bg-[#146C43] text-white"
                          : "bg-[#FF5A1F] text-[#0B0B09] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#E64B12] hover:shadow-[6px_6px_0px_#0B0B09]"
                      )}
                    >
                      <span>
                        {submitState === "loading"
                          ? "Submitting..."
                          : submitState === "done"
                          ? "Recorded ✓"
                          : "Submit application"}
                      </span>
                      {submitState === "idle" && <ArrowRight className="h-4 w-4" />}
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 h-[3px] bg-[#0B0B09] transition-all duration-300"
                        style={{
                          width:
                            submitState === "loading"
                              ? "80%"
                              : submitState === "done"
                              ? "100%"
                              : "0%",
                        }}
                      />
                    </button>
                    <span className="text-xs text-[#68645A]">
                      Used only for AI Activators selection.
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </ScrollChapter>

      {/* ================= FOOTER ================= */}
      <footer
        data-glow-theme="dark"
        className="border-t border-[#F7F2E8]/15 bg-[#0B0B09] py-14 text-[#F7F2E8]/75"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <div className="font-display text-lg font-extrabold text-[#F7F2E8]">
              AI Activators
            </div>
            <p className="mt-2 max-w-sm text-sm leading-relaxed">
              Run by NeuraCET, the Applied AI club of College of Engineering Trivandrum, together
              with CGPU Student Wing.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-xs">
              <Link to="/apply" className="text-[#FF5A1F] hover:underline">
                Full Apply Page →
              </Link>
              {ENABLE_PORTALS && (
                <>
                  <button
                    type="button"
                    onClick={() => openStudentPortal("/student")}
                    className="hover:text-[#FF5A1F]"
                  >
                    Student Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole("admin");
                      navigate("/admin");
                    }}
                    className="hover:text-[#FF5A1F]"
                  >
                    Coordinator
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 md:col-span-7">
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FF5A1F]">
                NeuraCET
              </div>
              <ul className="mt-3 space-y-2.5 font-mono text-xs">
                <li>
                  <a
                    href="https://neuracet.github.io/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#F7F2E8]"
                  >
                    <Rocket className="h-3.5 w-3.5" /> NeuraCET Website
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/NeuraCET"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#F7F2E8]"
                  >
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/neuracet/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#F7F2E8]"
                  >
                    <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:neuracet26@gmail.com"
                    className="inline-flex items-center gap-2 hover:text-[#F7F2E8]"
                  >
                    <Mail className="h-3.5 w-3.5" /> neuracet26@gmail.com
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#5f8bff]">
                CGPU &amp; Student Wing
              </div>
              <ul className="mt-3 space-y-2.5 font-mono text-xs">
                <li>
                  <a
                    href="https://www.linkedin.com/in/cgpu-college-of-engineering-trivandrum/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#F7F2E8]"
                  >
                    <Linkedin className="h-3.5 w-3.5" /> CGPU on LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/company/cgpu-career-guidance-and-placement-unit-cet-trivandrum"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#F7F2E8]"
                  >
                    <Linkedin className="h-3.5 w-3.5" /> CGPU Company Page
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/company/cet-cgpu-student-wing"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#F7F2E8]"
                  >
                    <Linkedin className="h-3.5 w-3.5" /> CGPU Student Wing on LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/cgpu.students.wing.cet"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#F7F2E8]"
                  >
                    <Instagram className="h-3.5 w-3.5" /> CGPU Student Wing on Instagram
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-3 border-t border-[#F7F2E8]/15 px-4 pt-6 font-mono text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>© 2026 NeuraCET × CGPU Student Wing · CET, Thiruvananthapuram</span>
          <span className="text-[#F7F2E8]/90">Crafted with ❤️ by NeuraCET for CET</span>
        </div>
      </footer>
    </div>
  );
}
