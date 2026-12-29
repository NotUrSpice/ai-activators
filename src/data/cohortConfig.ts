import type { Cohort } from "@/types";

export const COHORT_CONFIG: Cohort = {
  id: "cohort-2026-01",
  name: "AI Activators — Cohort 01",
  batchCode: "AI Activators",
  organizers: "NeuraCET × CGPU Student Wing",
  institution: "College of Engineering Trivandrum (CET)",
  durationSummary: "6 Months (16-Week Guided Programme + 4-Week Independent Capstone)",
  intakeTarget: "35–40 Students",
  weeklyHours: 3,
  structuredLearningHours: 1,
  practicalBuildingHours: 2,
  timetableCadence: "Dynamically published in two-week blocks",
  totalInstructionalHours: 96,
  guidedWeeks: 16,
  capstoneWeeks: 4,
  importantDates: [
    {
      id: "date-apps-open",
      label: "Applications Open",
      date: "15 Dec 2026",
      detail: "Online cohort registration opens for all CET undergraduate engineering branches.",
      status: "completed",
    },
    {
      id: "date-apps-close",
      label: "Application Deadline",
      date: "14 Jan 2027",
      detail: "Final submission cutoff for motivation, GitHub/LinkedIn links, and branch details.",
      status: "active",
    },
    {
      id: "date-screening",
      label: "Screening Assessment",
      date: "16–17 Jan 2027",
      detail: "Timed online diagnostic covering Python logic, probability, systems reasoning, and problem framing.",
      status: "upcoming",
    },
    {
      id: "date-results",
      label: "Cohort Selection Results",
      date: "18 Jan 2027",
      detail: "Shortlist & final 35–40 member cohort roster published via portal and CGPU notice.",
      status: "upcoming",
    },
    {
      id: "date-commence",
      label: "Cohort Commencement",
      date: "20 Jan 2027",
      detail: "Orientation, GitHub organisation onboarding, and Phase I Kickoff (Block 01 published).",
      status: "upcoming",
    },
  ],
};

export const SELECTION_STAGES = [
  {
    step: "01",
    title: "Eligibility & Application",
    badge: "Open to All Branches",
    summary:
      "Open to motivated CET undergraduates across all engineering branches and semesters. Prior AI/ML experience is NOT mandatory — curiosity, consistency, and willingness to build are.",
    criteria: [
      "Enrolled undergraduate student at CET Trivandrum",
      "Basic programming familiarity (or readiness to calibrate in Week 1)",
      "Commitment to 3+ hours/week for 6 months",
    ],
  },
  {
    step: "02",
    title: "Diagnostic Screening Test",
    badge: "Timed Assessment",
    summary:
      "Applicants complete a structured screening assessment evaluating analytical reasoning, Python/programming logic, foundational math intuition, and engineering judgement.",
    criteria: [
      "30-minute interactive MCQ & scenario assessment",
      "Evaluates problem-solving clarity over rote memorisation",
      "No specialised ML framework prerequisites tested",
    ],
  },
  {
    step: "03",
    title: "Review & Cohort Onboarding",
    badge: "35–40 Seats",
    summary:
      "NeuraCET technical leads and CGPU Student Wing coordinators review screening scores alongside application motivation to form a balanced, high-momentum cohort.",
    criteria: [
      "35–40 selected students per cohort",
      "Balanced representation across branches and semesters",
      "Immediate onboarding to GitHub org & Block 01 timetable",
    ],
  },
];

export const LANDING_FAQS = [
  {
    id: "faq-1",
    question: "What makes AI Activators different from an online AI course?",
    answer:
      "AI Activators is an Applied AI Engineering Programme, not a passive video playlist. Every week pairs 1 hour of structured conceptual learning with 2 hours of hands-on practical building, culminating in evaluated phase deliverables and a 4-week independent capstone with technical defence.",
  },
  {
    id: "faq-2",
    question: "Do I need prior Machine Learning or AI experience to apply?",
    answer:
      "No. Prior AI experience is not mandatory. Phase I starts by calibrating Python proficiency, Git/GitHub workflows, APIs, and AI-assisted development before moving into ML foundations, neural networks, LLMs, RAG, and agentic systems.",
  },
  {
    id: "faq-3",
    question: "How is the weekly 3-hour commitment structured?",
    answer:
      "Each week runs 3 core hours: 1 hour of structured conceptual learning and architecture, plus 2 hours of guided practical project building. The timetable is published dynamically in two-week blocks to accommodate CET academic schedules and exams.",
  },
  {
    id: "faq-4",
    question: "Why is intake capped at 35–40 students?",
    answer:
      "Unlike massive open lectures, every deliverable in AI Activators receives technical review, debugging feedback, and architectural critique. Capping the cohort at 35–40 students ensures meaningful mentorship from NeuraCET leads and CGPU Student Wing coordinators.",
  },
  {
    id: "faq-5",
    question: "Can students outside Computer Science apply?",
    answer:
      "Yes. NeuraCET × CGPU Student Wing intentionally welcomes students from ME, ECE, EEE, CE, IE, AE, and CS. Modern applied AI needs domain problem-solvers across every engineering discipline.",
  },
  {
    id: "faq-6",
    question: "What external platforms are integrated into the learning path?",
    answer:
      "The cohort draws curated supplementary units from NVIDIA Deep Learning Institute, Harvard CS50, Stanford CS329Z & CS229, DeepLearning.AI, Google ML Crash Course, Hugging Face, and Coursera — mapped directly to weekly cohort modules.",
  },
  {
    id: "faq-7",
    question: "How do participants earn the AI Activators completion credential?",
    answer:
      "Attendance alone does not qualify for certification. Participants must complete essential weekly/phase deliverables, submit a working deployed capstone with evaluation evidence, and pass an individual technical defence.",
  },
];
