import type { Announcement } from "@/types";

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-01",
    title: "Block 01 & Block 02 Timetable Published (Weeks 1–4)",
    summary:
      "Dynamic two-week schedule blocks for Phase I (Engineering Foundations) and Phase II (ML Foundations) are now live in the Schedule portal.",
    content:
      "The first two dynamic timetable blocks covering Weeks 1 through 4 are published. Each week comprises 1 hour of structured learning (CGPU Seminar Hall / Hybrid) and 2 hours of practical project building (Central Computing Facility). Please verify your GitHub handle in your Student Profile before Lab 01.",
    date: "2027-01-18",
    category: "Schedule",
    priority: "urgent",
    published: true,
    author: "CGPU SW × NeuraCET Coordination Desk",
    readByIds: [],
  },
  {
    id: "ann-02",
    title: "Cohort 01 Screening Window & Diagnostic Guidelines",
    summary:
      "The 30-minute diagnostic screening assessment is open for registered CET applicants. Review instructions before launching the timer.",
    content:
      "Registered applicants can access the Screening Portal to complete the 10-question diagnostic. Remember: no prior ML framework knowledge is expected. Focus on clear Python reasoning, probability fundamentals, API reliability concepts, and architectural judgement.",
    date: "2027-01-10",
    category: "Screening",
    priority: "high",
    published: true,
    author: "NeuraCET Screening Committee",
    readByIds: [],
  },
  {
    id: "ann-03",
    title: "AI-Assisted Development Policy (Codex, Cursor, Claude Code)",
    summary:
      "How coding agents may be used across weekly deliverables without compromising engineering ownership.",
    content:
      "Participants are encouraged to use modern coding agents during labs and assignments. However, every GitHub submission must include reviewed diffs, passing Pytest suites, meaningful commit history, and the ability to explain and defend the implementation during Week 12 & Capstone defences.",
    date: "2027-01-15",
    category: "Curriculum",
    priority: "normal",
    published: true,
    author: "S Kailas · Technical Lead",
    readByIds: ["stu-demo-01"],
  },
  {
    id: "ann-04",
    title: "External NVIDIA DLI & Stanford CS329Z Companion Mapping",
    summary:
      "Mapped open-source NVIDIA Deep Learning Institute notebooks and Stanford CS329Z lectures in the Learning Resources hub.",
    content:
      "Curated supplementary materials from NVIDIA, Harvard CS50, Stanford (CS229 & CS329Z), DeepLearning.AI, and Coursera have been aligned to specific cohort weeks. External courses strengthen foundational understanding and are completely optional for certificate eligibility.",
    date: "2027-01-12",
    category: "Curriculum",
    priority: "normal",
    published: true,
    author: "Academic Quality Desk",
    readByIds: ["stu-demo-01"],
  },
];
