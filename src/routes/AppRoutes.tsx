import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PortalLayout } from "@/layouts/PortalLayout";
import { PublicLayout } from "@/layouts/PublicLayout";
import { ApplyPage } from "@/pages/ApplyPage";
import { LandingPage } from "@/pages/LandingPage";
import { AdminAnnouncementsPage } from "@/pages/admin/AdminAnnouncementsPage";
import { AdminCandidatesPage } from "@/pages/admin/AdminCandidatesPage";
import { AdminCurriculumPage } from "@/pages/admin/AdminCurriculumPage";
import { AdminOverviewPage } from "@/pages/admin/AdminOverviewPage";
import { AdminSchedulePage } from "@/pages/admin/AdminSchedulePage";
import { AdminScreeningPage } from "@/pages/admin/AdminScreeningPage";
import { AnnouncementsPage } from "@/pages/student/AnnouncementsPage";
import { CurriculumPage } from "@/pages/student/CurriculumPage";
import { ProfilePage } from "@/pages/student/ProfilePage";
import { ProjectsPage } from "@/pages/student/ProjectsPage";
import { ResourcesPage } from "@/pages/student/ResourcesPage";
import { SchedulePage } from "@/pages/student/SchedulePage";
import { ScreeningPage } from "@/pages/student/ScreeningPage";
import { StudentDashboardPage } from "@/pages/student/StudentDashboardPage";

export const ROUTES = {
  home: "/",
  apply: "/apply",
  student: {
    dashboard: "/student",
    curriculum: "/student/curriculum",
    schedule: "/student/schedule",
    screening: "/student/screening",
    resources: "/student/resources",
    projects: "/student/projects",
    announcements: "/student/announcements",
    profile: "/student/profile",
  },
  admin: {
    overview: "/admin",
    candidates: "/admin/candidates",
    curriculum: "/admin/curriculum",
    schedule: "/admin/schedule",
    screening: "/admin/screening",
    announcements: "/admin/announcements",
  },
} as const;

function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="bg-dots-cream flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="border-2 border-[#0B0B09] bg-[#FFFCF5] p-8 shadow-[6px_6px_0px_#FF5A1F]">
          <div className="font-mono text-xs font-bold uppercase text-[#0047FF]">404 · Route Not Found</div>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase">Page Not Found</h1>
          <p className="mt-2 max-w-md text-sm text-[#44463F]">
            The requested AI Activators route does not exist. Return to the main portal.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/">
              <Button variant="primary">Landing Page</Button>
            </Link>
            <Link to="/student">
              <Button variant="secondary">Student Portal</Button>
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Experience */}
      <Route
        path={ROUTES.home}
        element={
          <PublicLayout>
            <LandingPage />
          </PublicLayout>
        }
      />
      <Route
        path={ROUTES.apply}
        element={
          <PublicLayout>
            <ApplyPage />
          </PublicLayout>
        }
      />

      {/* Student Portal */}
      <Route
        path={ROUTES.student.dashboard}
        element={
          <PortalLayout mode="student">
            <StudentDashboardPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.student.curriculum}
        element={
          <PortalLayout mode="student">
            <CurriculumPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.student.schedule}
        element={
          <PortalLayout mode="student">
            <SchedulePage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.student.screening}
        element={
          <PortalLayout mode="student">
            <ScreeningPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.student.resources}
        element={
          <PortalLayout mode="student">
            <ResourcesPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.student.projects}
        element={
          <PortalLayout mode="student">
            <ProjectsPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.student.announcements}
        element={
          <PortalLayout mode="student">
            <AnnouncementsPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.student.profile}
        element={
          <PortalLayout mode="student">
            <ProfilePage />
          </PortalLayout>
        }
      />

      {/* Admin / Coordinator Dashboard */}
      <Route
        path={ROUTES.admin.overview}
        element={
          <PortalLayout mode="admin">
            <AdminOverviewPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.admin.candidates}
        element={
          <PortalLayout mode="admin">
            <AdminCandidatesPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.admin.curriculum}
        element={
          <PortalLayout mode="admin">
            <AdminCurriculumPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.admin.schedule}
        element={
          <PortalLayout mode="admin">
            <AdminSchedulePage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.admin.screening}
        element={
          <PortalLayout mode="admin">
            <AdminScreeningPage />
          </PortalLayout>
        }
      />
      <Route
        path={ROUTES.admin.announcements}
        element={
          <PortalLayout mode="admin">
            <AdminAnnouncementsPage />
          </PortalLayout>
        }
      />

      {/* Helpful redirects & 404 */}
      <Route path="/screening" element={<Navigate to="/student/screening" replace />} />
      <Route path="/curriculum" element={<Navigate to="/student/curriculum" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
