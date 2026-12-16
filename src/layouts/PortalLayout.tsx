import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Bell,
  BookOpen,
  Calendar,
  ClipboardCheck,
  FolderGit2,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Sliders,
  User,
  Users,
  X,
} from "lucide-react";
import { BrandLockup } from "@/components/common/BrandMark";
import { RoleSwitcher } from "@/components/common/RoleSwitcher";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/cn";

const STUDENT_NAV = [
  { label: "Dashboard", to: "/student", icon: LayoutDashboard, end: true },
  { label: "Curriculum", to: "/student/curriculum", icon: BookOpen },
  { label: "Schedule", to: "/student/schedule", icon: Calendar },
  { label: "Screening", to: "/student/screening", icon: ClipboardCheck },
  { label: "Resources", to: "/student/resources", icon: Library },
  { label: "Projects", to: "/student/projects", icon: FolderGit2 },
  { label: "Announcements", to: "/student/announcements", icon: Bell },
  { label: "Profile", to: "/student/profile", icon: User },
];

const ADMIN_NAV = [
  { label: "Overview", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Candidates", to: "/admin/candidates", icon: Users },
  { label: "Curriculum", to: "/admin/curriculum", icon: BookOpen },
  { label: "Schedule", to: "/admin/schedule", icon: Calendar },
  { label: "Screening", to: "/admin/screening", icon: Sliders },
  { label: "Announcements", to: "/admin/announcements", icon: Bell },
];

export function PortalLayout({
  mode,
  children,
}: {
  mode: "student" | "admin";
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { student } = useApp();
  const navItems = mode === "admin" ? ADMIN_NAV : STUDENT_NAV;

  const sidebarContent = (
    <div
      className={cn(
        "flex h-full flex-col justify-between text-[#F3EEDF]",
        mode === "admin" ? "bg-[#202321]" : "bg-[#090A09]"
      )}
    >
      <div>
        <div className="border-b border-[#F3EEDF]/15 p-4">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLockup dark />
          </Link>
          <div className="mt-3 flex items-center justify-between">
            <Badge variant={mode === "admin" ? "navy" : "orange"}>
              {mode === "admin" ? "Coordinator Ops" : "Student Portal"}
            </Badge>
            <span className="font-mono text-[10px] font-bold uppercase text-[#F3EEDF]/55">
              Demo Mode
            </span>
          </div>
        </div>

        <nav className="space-y-1 p-3" aria-label={`${mode} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 border px-3 py-2.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors",
                    isActive
                      ? mode === "admin"
                        ? "border-[#B8C9D9]/50 bg-[#303D5B] text-[#F3EEDF]"
                        : "border-[#11110F] bg-[#FF5722] text-[#11110F]"
                      : "border-transparent text-[#F3EEDF]/75 hover:border-[#F3EEDF]/25 hover:bg-[#343B36]/40 hover:text-[#F3EEDF]"
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#F3EEDF]/15 p-4">
        <div className="mb-3 border border-[#F3EEDF]/20 bg-[#343B36]/45 p-3">
          <div className="font-mono text-[10px] font-bold uppercase text-[#B8C9D9]">
            {mode === "admin" ? "Active Coordinator" : student.cohortBatch}
          </div>
          <div className="mt-1 truncate font-display text-sm font-bold text-[#F3EEDF]">
            {mode === "admin" ? "NeuraCET × CGPU Lead" : student.fullName}
          </div>
          <div className="truncate font-mono text-[10px] text-[#F3EEDF]/65">
            {mode === "admin" ? "Neutral Ops Sandbox" : student.department}
          </div>
        </div>

        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 border border-[#F3EEDF]/30 bg-transparent px-3 py-2 font-mono text-[11px] font-bold uppercase text-[#F3EEDF] transition-colors hover:border-[#FF5722] hover:text-[#FF5722]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Public Landing</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "min-h-screen text-[#11110F]",
        mode === "admin" ? "bg-[#D7D4CC]/45" : "bg-[#F3EEDF]"
      )}
    >
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r-2 border-[#11110F] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#090A09]/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-72 border-r-2 border-[#11110F]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end bg-[#090A09] p-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="border border-[#F3EEDF]/35 p-1.5 text-[#F3EEDF]"
                aria-label="Close navigation drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header
          className={cn(
            "sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#11110F]/30 px-4 py-3 sm:px-6",
            mode === "admin" ? "bg-[#FAF7EE]" : "bg-[#F3EEDF]/95 backdrop-blur-sm"
          )}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid h-9 w-9 place-items-center border-[1.5px] border-[#11110F] bg-[#FAF7EE] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#585850]">
                AI Activators · NeuraCET × CGPU SW
              </div>
              <div className="font-display text-sm font-bold uppercase sm:text-base">
                {mode === "admin"
                  ? "Coordinator Operations Console (Mock)"
                  : "Applied AI Cohort Portal (Mock)"}
              </div>
            </div>
          </div>

          <RoleSwitcher compact />
        </header>

        <main
          className={cn(
            "flex-1 p-4 sm:p-6 lg:p-8",
            mode === "admin" ? "bg-[#E6E3DC]" : "bg-[#F3EEDF]"
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
