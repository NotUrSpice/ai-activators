import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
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
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/cn";

interface NavGroup {
  heading?: string;
  items: { label: string; to: string; icon: typeof LayoutDashboard; end?: boolean }[];
}

const STUDENT_GROUPS: NavGroup[] = [
  {
    heading: "Cohort",
    items: [
      { label: "Dashboard", to: "/student", icon: LayoutDashboard, end: true },
      { label: "Curriculum", to: "/student/curriculum", icon: BookOpen },
      { label: "Schedule", to: "/student/schedule", icon: Calendar },
      { label: "Resources", to: "/student/resources", icon: Library },
    ],
  },
  {
    heading: "Build & Screen",
    items: [
      { label: "Screening", to: "/student/screening", icon: ClipboardCheck },
      { label: "Projects", to: "/student/projects", icon: FolderGit2 },
    ],
  },
  {
    heading: "Updates",
    items: [
      { label: "Announcements", to: "/student/announcements", icon: Bell },
      { label: "Profile", to: "/student/profile", icon: User },
    ],
  },
];

const ADMIN_GROUPS: NavGroup[] = [
  {
    heading: "Operations",
    items: [
      { label: "Overview", to: "/admin", icon: LayoutDashboard, end: true },
      { label: "Candidates", to: "/admin/candidates", icon: Users },
      { label: "Curriculum", to: "/admin/curriculum", icon: BookOpen },
      { label: "Schedule", to: "/admin/schedule", icon: Calendar },
      { label: "Screening", to: "/admin/screening", icon: Sliders },
      { label: "Announcements", to: "/admin/announcements", icon: Bell },
    ],
  },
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
  const location = useLocation();

  const groups = mode === "admin" ? ADMIN_GROUPS : STUDENT_GROUPS;
  const flatItems = groups.flatMap((g) => g.items);
  const currentNav =
    flatItems.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) ?? flatItems[0];

  const sidebarContent = (
    <div
      className={cn(
        "flex h-full flex-col justify-between text-[#F3EEDF]",
        mode === "admin" ? "bg-[#202321]" : "bg-[#090A09]"
      )}
    >
      <div>
        <div className="border-b border-[#F3EEDF]/15 px-4 py-4">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLockup dark />
          </Link>
        </div>

        <nav className="space-y-5 p-3.5" aria-label={`${mode} navigation`}>
          {groups.map((group, gIdx) => (
            <div key={gIdx}>
              {group.heading && (
                <div className="mb-1.5 px-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#F3EEDF]/45">
                  {group.heading}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 border px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors",
                          isActive
                            ? mode === "admin"
                              ? "border-[#B8C9D9]/50 bg-[#303D5B] text-[#F3EEDF]"
                              : "border-[#11110F] bg-[#FF5722] text-[#11110F]"
                            : "border-transparent text-[#F3EEDF]/75 hover:bg-[#343B36]/40 hover:text-[#F3EEDF]"
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#F3EEDF]/15 p-4">
        <div className="mb-3 truncate font-mono text-[11px] font-semibold text-[#F3EEDF]/75">
          {mode === "admin" ? "Coordinator Ops (Demo)" : student.fullName}
        </div>
        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 border border-[#F3EEDF]/25 px-3 py-2 font-mono text-[11px] font-bold uppercase text-[#F3EEDF]/85 transition-colors hover:border-[#FF5722] hover:text-[#FF5722]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Exit to Home</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "min-h-screen text-[#11110F]",
        mode === "admin" ? "bg-[#E6E3DC]" : "bg-[#F3EEDF]"
      )}
    >
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r-2 border-[#11110F] lg:block">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#090A09]/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 border-r-2 border-[#11110F]"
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

      <div className="flex min-h-screen flex-col lg:pl-60">
        <header
          className={cn(
            "sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#11110F]/20 px-4 py-3 sm:px-6",
            mode === "admin" ? "bg-[#FAF7EE]" : "bg-[#F3EEDF]/95 backdrop-blur-sm"
          )}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid h-9 w-9 place-items-center border border-[#11110F]/50 bg-[#FAF7EE] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h2 className="font-display text-base font-bold uppercase tracking-tight sm:text-lg">
              {currentNav.label}
            </h2>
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
