# AI Activators — NeuraCET × CGPU Student Wing

> **Status: Work in Progress (WIP)**  
> This repository currently contains the **frontend skeleton and interactive UI** for **AI Activators**, using mock datasets and `localStorage`-backed service abstractions. Backend APIs, authentication, database persistence, server-side screening evaluation, and email notifications are not yet integrated.

**AI Activators** is a six-month, screening-based Applied AI Engineering cohort jointly organized by **NeuraCET** and the **CGPU Student Wing** at the **College of Engineering Trivandrum (CET)**.

---

## Programme Snapshot

- **Duration:** ~6 Months (16-week guided learning programme + 4-week independent capstone)
- **Cohort Intake:** 35–40 students (open to all CET engineering branches; prior AI experience not mandatory)
- **Weekly Cadence:** 3 hours/week (1 hour structured learning + 2 hours practical project building)
- **Timetable:** Dynamically published in two-week blocks
- **Selection:** Application + diagnostic screening assessment
- **Organizers:** NeuraCET × CGPU Student Wing, CET Trivandrum

---

## What Is Built So Far (Frontend Prototype)

### 1. Public Experience (`/`, `/apply`)
- **Landing Page (`/`):** Hero overview, programme philosophy & three levels of technical development, `Learn → Build → Deploy` roadmap & four competency pillars, weekly structure, filterable 16-week curriculum preview + 4-week capstone timeline, selection process, configurable important dates, and interactive FAQ.
- **Multi-Step Application (`/apply`):** 3-step validated registration flow (Academic Details → Profiles & Background → Motivation & Review) with local mock submission confirmation.

### 2. Student Portal (`/student/*`)
- **Dashboard (`/student`):** Cohort progress metrics, Recharts phase completion bar chart, upcoming sessions, announcements, and capstone milestones.
- **Curriculum Explorer (`/student/curriculum`):** Authoritative 8-phase, 16-week syllabus with expandable module details, objectives, syllabus topics, practical implementations, deliverables, scope notes, and local week-completion toggles.
- **Schedule (`/student/schedule`):** Two-week timetable blocks in Block Grid and List views with session type filters and detail modal.
- **Screening Portal (`/student/screening`):** Dark technical interface featuring eligibility status, instructions, timed 10-question MCQ flow, question palette, Mark for Review, submission confirmation, mock scoring, and answer explanations.
- **Learning Resources (`/student/resources`):** Filterable companion resource library spanning NVIDIA DLI, Harvard CS50, Stanford (`CS329Z` & `CS229`), DeepLearning.AI, Coursera, Hugging Face, Google ML Crash Course, and GitHub.
- **Projects (`/student/projects`), Announcements (`/student/announcements`), & Profile (`/student/profile`):** Showcase modal, read/unread notice tracking, and editable local profile state.

### 3. Coordinator / Admin Dashboard (`/admin/*`)
Accessible via the top-bar **Demo Role Switcher**:
- **Overview (`/admin`):** Application KPIs and Recharts branch/status visualizations.
- **Candidate Management (`/admin/candidates`):** Searchable applicant table, profile review modal, and simulated status updates.
- **Curriculum Management (`/admin/curriculum`):** Add, edit, reorder, or restore default syllabus modules.
- **Schedule Management (`/admin/schedule`):** Add, edit, and delete sessions across two-week blocks.
- **Screening Management (`/admin/screening`):** Configure test window/duration/passing threshold and manage the local MCQ bank.
- **Announcements Management (`/admin/announcements`):** Create, edit, prioritize, and publish/unpublish cohort notices.

---

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 6**
- **Tailwind CSS** + custom neo-brutalist design tokens (`src/index.css`, `tailwind.config.ts`)
- **React Router v6** (`src/routes/AppRoutes.tsx`)
- **Lucide React** (icons)
- **Recharts** (cohort & admissions charts)

---

## Project Structure

```text
src/
├── components/
│   ├── common/      # BrandLockup, MarqueeBand, RoleSwitcher, SectionHeader, StatusBadge, EmptyState
│   └── ui/          # Button, Card, Badge, Input/Select/Textarea, Tabs, Dialog, Progress, Toast
├── context/         # AppContext (demo role switcher, active student state, toast notifications)
├── data/            # Authoritative syllabus, cohort config, mock schedule, resources, screening bank, projects
├── layouts/         # PublicLayout, PortalLayout (Student & Coordinator sidebar shells)
├── pages/
│   ├── admin/       # Coordinator dashboard pages
│   ├── student/     # Student portal & screening pages
│   ├── ApplyPage.tsx
│   └── LandingPage.tsx
├── routes/          # Centralized route definitions
├── services/        # Mock API service abstractions (localStorage-backed)
├── types/           # Shared TypeScript interfaces
└── utils/           # Classname and formatting helpers
```

---

## Running Locally

```bash
npm install
npm run dev
```

To run typechecking and a production build:

```bash
npm run build
```

---

## Planned Next Steps (WIP)

- [ ] Backend API & database integration (replacing `src/services/*` mock implementations)
- [ ] Real student & coordinator authentication + role-based access control
- [ ] Server-side screening assessment delivery, timing enforcement, and scoring
- [ ] Email / notification delivery for applications, screening windows, and two-week schedule drops
- [ ] Live cohort analytics and deliverable submission tracking
