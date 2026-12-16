export type UserRole = "public" | "student" | "admin";

export type ApplicationStatus =
  | "not_applied"
  | "submitted"
  | "screening_scheduled"
  | "shortlisted"
  | "selected"
  | "waitlisted"
  | "rejected";

export type ScreeningStatus =
  | "not_eligible"
  | "eligible"
  | "in_progress"
  | "submitted"
  | "evaluated";

export interface Student {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  semester: string;
  githubUrl: string;
  linkedinUrl: string;
  priorExperience: string;
  motivation: string;
  applicationStatus: ApplicationStatus;
  screeningStatus: ScreeningStatus;
  cohortId: string;
  cohortBatch: string;
  joinedAt: string;
  completedWeekIds: string[];
  attendanceRate: number;
  deliverablesCompleted: number;
  totalDeliverables: number;
}

export interface Application {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  semester: string;
  githubUrl: string;
  linkedinUrl: string;
  priorExperience: string;
  motivation: string;
  status: ApplicationStatus;
  screeningScore?: number;
  submittedAt: string;
  reviewerNotes?: string;
}

export interface Cohort {
  id: string;
  name: string;
  batchCode: string;
  organizers: string;
  institution: string;
  durationSummary: string;
  intakeTarget: string;
  weeklyHours: number;
  structuredLearningHours: number;
  practicalBuildingHours: number;
  timetableCadence: string;
  totalInstructionalHours: number;
  guidedWeeks: number;
  capstoneWeeks: number;
  importantDates: {
    id: string;
    label: string;
    date: string;
    detail: string;
    status: "completed" | "active" | "upcoming";
  }[];
}

export interface SyllabusTopicGroup {
  groupTitle?: string;
  items: string[];
}

export interface Module {
  id: string;
  weekNumber: number;
  phaseNumber: string;
  phaseTitle: string;
  monthLabel: string;
  title: string;
  specificLearningFocus: string;
  objective: string;
  topics: SyllabusTopicGroup[];
  technologies: string[];
  practicalImplementation: string[];
  deliverable: string;
  scopeLimitation?: string;
  estimatedHours: number;
  order: number;
}

export interface CapstoneMilestone {
  weekLabel: string;
  milestone: string;
}

export interface CompetencyPillar {
  id: string;
  roman: string;
  title: string;
  subtitle: string;
  competencies: string[];
}

export interface Session {
  id: string;
  blockId: string;
  blockTitle: string;
  weekNumber: number;
  title: string;
  type: "learning" | "project_building" | "review_lab";
  date: string;
  startTime: string;
  endTime: string;
  mode: "In-Person · CET" | "Hybrid · CET / Discord" | "Online Lab";
  location: string;
  instructor: string;
  description: string;
  status: "completed" | "upcoming" | "live";
  resourceLinks: { label: string; url: string }[];
  relatedModuleId?: string;
}

export type ResourceProvider =
  | "NVIDIA"
  | "CS50"
  | "Stanford"
  | "DeepLearning.AI"
  | "Coursera"
  | "Hugging Face"
  | "Google"
  | "GitHub";

export type ResourceType = "Course" | "Lecture" | "Video" | "Documentation" | "Repository";

export interface Resource {
  id: string;
  title: string;
  provider: ResourceProvider;
  type: ResourceType;
  modulePhase: string;
  weekAlignment: string;
  description: string;
  topics: string[];
  url: string;
  isFree: boolean;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  techStack: string[];
  githubUrl: string;
  demoUrl?: string;
  teamMembers: string[];
  status: "deployed" | "in_progress" | "prototype";
  phaseTag: string;
  featured?: boolean;
}

export interface Question {
  id: string;
  prompt: string;
  codeSnippet?: string;
  category: "Python & Logic" | "Math & Probability" | "Systems & APIs" | "AI Engineering";
  difficulty: "Foundational" | "Applied" | "Analytical";
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface ScreeningConfig {
  title: string;
  durationMinutes: number;
  totalQuestions: number;
  passingPercentage: number;
  isWindowOpen: boolean;
  windowLabel: string;
  instructions: string[];
}

export interface ScreeningAttempt {
  startedAt: string;
  submittedAt?: string;
  answers: Record<string, number>;
  markedForReview: string[];
  timeRemainingSeconds: number;
  score?: number;
  totalQuestions: number;
  passed?: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  content: string;
  date: string;
  category: "Schedule" | "Screening" | "Curriculum" | "Operations" | "Project";
  priority: "urgent" | "high" | "normal";
  published: boolean;
  author: string;
  readByIds: string[];
}
