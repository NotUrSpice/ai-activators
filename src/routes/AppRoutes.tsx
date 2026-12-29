import { Suspense, lazy } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/layouts/PublicLayout";
import { ApplyPage } from "@/pages/ApplyPage";
import { LandingPage } from "@/pages/LandingPage";

// Student & Admin portals are excluded from the public build unless VITE_ENABLE_PORTALS="true"
const ENABLE_PORTALS = import.meta.env.VITE_ENABLE_PORTALS === "true";

const PortalLayout = lazy(() =>
  import("@/layouts/PortalLayout").then((m) => ({ default: m.PortalLayout }))
);
const AdminAnnouncementsPage = lazy(() =>
  import("@/pages/admin/AdminAnnouncementsPage").then((m) => ({
    default: m.AdminAnnouncementsPage,
  }))
);
const AdminCandidatesPage = lazy(() =>
  import("@/pages/admin/AdminCandidatesPage").then((m) => ({
    default: m.AdminCandidatesPage,
  }))
);
const AdminCurriculumPage = lazy(() =>
  import("@/pages/admin/AdminCurriculumPage").then((m) => ({
    default: m.AdminCurriculumPage,
  }))
);
const AdminOverviewPage = lazy(() =>
  import("@/pages/admin/AdminOverviewPage").then((m) => ({
    default: m.AdminOverviewPage,
  }))
);
const AdminSchedulePage = lazy(() =>
  import("@/pages/admin/AdminSchedulePage").then((m) => ({
    default: m.AdminSchedulePage,
  }))
);
const AdminScreeningPage = lazy(() =>
  import("@/pages/admin/AdminScreeningPage").then((m) => ({
    default: m.AdminScreeningPage,
  }))
);
const AnnouncementsPage = lazy(() =>
  import("@/pages/student/AnnouncementsPage").then((m) => ({
    default: m.AnnouncementsPage,
  }))
);
const CurriculumPage = lazy(() =>
  import("@/pages/student/CurriculumPage").then((m) => ({
    default: m.CurriculumPage,
  }))
);
const ProfilePage = lazy(() =>
  import("@/pages/student/ProfilePage").then((m) => ({ default: m.ProfilePage }))
);
const ProjectsPage = lazy(() =>
  import("@/pages/student/ProjectsPage").then((m) => ({ default: m.ProjectsPage }))
);
const ResourcesPage = lazy(() =>
  import("@/pages/student/ResourcesPage").then((m) => ({
    default: m.ResourcesPage,
  }))
);
const SchedulePage = lazy(() =>
  import("@/pages/student/SchedulePage").then((m) => ({ default: m.SchedulePage }))
);
const ScreeningPage = lazy(() =>
  import("@/pages/student/ScreeningPage").then((m) => ({
    default: m.ScreeningPage,
  }))
);
const StudentDashboardPage = lazy(() =>
  import("@/pages/student/StudentDashboardPage").then((m) => ({
    default: m.StudentDashboardPage,
  }))
);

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
          <div className="font-mono text-xs font-bold uppercase text-[#0047FF]">
            404 · Page Not Found
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase">Page Not Found</h1>
          <p className="mt-2 max-w-md text-sm text-[#44463F]">
            The requested AI Activators page does not exist.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/">
              <Button variant="primary">Back to Home</Button>
            </Link>
            <Link to="/apply">
              <Button variant="outline">Apply Now</Button>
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

      {ENABLE_PORTALS ? (
        <>
          <Route
            path={ROUTES.student.dashboard}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="student">
                  <StudentDashboardPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.student.curriculum}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="student">
                  <CurriculumPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.student.schedule}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="student">
                  <SchedulePage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.student.screening}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="student">
                  <ScreeningPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.student.resources}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="student">
                  <ResourcesPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.student.projects}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="student">
                  <ProjectsPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.student.announcements}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="student">
                  <AnnouncementsPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.student.profile}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="student">
                  <ProfilePage />
                </PortalLayout>
              </Suspense>
            }
          />

          <Route
            path={ROUTES.admin.overview}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="admin">
                  <AdminOverviewPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.admin.candidates}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="admin">
                  <AdminCandidatesPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.admin.curriculum}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="admin">
                  <AdminCurriculumPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.admin.schedule}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="admin">
                  <AdminSchedulePage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.admin.screening}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="admin">
                  <AdminScreeningPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route
            path={ROUTES.admin.announcements}
            element={
              <Suspense fallback={null}>
                <PortalLayout mode="admin">
                  <AdminAnnouncementsPage />
                </PortalLayout>
              </Suspense>
            }
          />
          <Route path="/screening" element={<Navigate to="/student/screening" replace />} />
          <Route path="/curriculum" element={<Navigate to="/student/curriculum" replace />} />
        </>
      ) : (
        <>
          <Route path="/student/*" element={<Navigate to="/" replace />} />
          <Route path="/admin/*" element={<Navigate to="/" replace />} />
          <Route path="/screening" element={<Navigate to="/#selection" replace />} />
          <Route path="/curriculum" element={<Navigate to="/#curriculum" replace />} />
        </>
      )}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
