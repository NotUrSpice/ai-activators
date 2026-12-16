import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FolderGit2,
  Library,
  Target,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ApplicationStatusBadge, ScreeningStatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/context/AppContext";
import { COHORT_CONFIG } from "@/data/cohortConfig";
import { CAPSTONE_SCHEDULE } from "@/data/syllabus";
import { announcementService } from "@/services/announcementService";
import { curriculumService } from "@/services/curriculumService";
import { scheduleService } from "@/services/scheduleService";
import type { Announcement, Module, Session } from "@/types";
import { formatDate } from "@/utils/format";

export function StudentDashboardPage() {
  const { student } = useApp();
  const [modules, setModules] = useState<Module[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const [mods, sess, anns] = await Promise.all([
        curriculumService.getModules(),
        scheduleService.getSessions(),
        announcementService.getAnnouncements(false),
      ]);
      if (!active) return;
      setModules(mods);
      setSessions(sess);
      setAnnouncements(anns);
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const totalWeeks = modules.length || 16;
  const completedCount = student.completedWeekIds.length;
  const completionPct = Math.round((completedCount / totalWeeks) * 100);

  const upcomingSessions = sessions.filter((s) => s.status !== "completed").slice(0, 3);
  const recentAnnouncements = announcements.slice(0, 3);

  const phaseMap = new Map<string, { phase: string; total: number; completed: number }>();
  modules.forEach((m) => {
    const existing = phaseMap.get(m.phaseNumber) ?? {
      phase: m.phaseNumber.replace("Phase ", "P"),
      total: 0,
      completed: 0,
    };
    existing.total += 1;
    if (student.completedWeekIds.includes(m.id)) {
      existing.completed += 1;
    }
    phaseMap.set(m.phaseNumber, existing);
  });
  const chartData = Array.from(phaseMap.values());

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-36 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
          <div className="h-36 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
          <div className="h-36 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Calm, structured Student Welcome Header */}
      <div className="border-2 border-[#11110F] bg-[#FAF7EE] p-6 shadow-[4px_4px_0px_#11110F]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="beige">{student.cohortBatch}</Badge>
              <ApplicationStatusBadge status={student.applicationStatus} />
              <ScreeningStatusBadge status={student.screeningStatus} />
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-[#11110F] sm:text-4xl">
              Welcome back, {student.fullName}
            </h1>
            <p className="mt-1 text-sm text-[#585850]">
              {student.department} ({student.semester}) · {student.college}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/student/screening">
              <Button variant="primary" size="sm">
                <ClipboardCheck className="h-4 w-4" />
                Screening Portal
              </Button>
            </Link>
            <Link to="/student/curriculum">
              <Button variant="secondary" size="sm">
                <BookOpen className="h-4 w-4" />
                16-Week Syllabus
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Metrics Row — Calmer organic fills, minimal borders */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card shadow="none" borderWeight="thin" tone="surface">
          <CardContent className="p-5">
            <div className="font-mono text-[11px] font-bold uppercase text-[#585850]">
              Curriculum Progress
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display text-3xl font-bold">{completionPct}%</span>
              <span className="font-mono text-xs font-bold text-[#FF5722]">
                {completedCount}/{totalWeeks} Weeks
              </span>
            </div>
            <Progress value={completionPct} tone="orange" className="mt-3" />
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="sage">
          <CardContent className="p-5">
            <div className="font-mono text-[11px] font-bold uppercase text-[#2E302C]">
              Weekly Commitment
            </div>
            <div className="mt-2 font-display text-3xl font-bold">3 HRS / WK</div>
            <p className="mt-1 font-mono text-[11px] font-semibold text-[#2457FF]">
              1h Learning + 2h Project Build
            </p>
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="beige">
          <CardContent className="p-5">
            <div className="font-mono text-[11px] font-bold uppercase text-[#585850]">
              Session Attendance
            </div>
            <div className="mt-2 font-display text-3xl font-bold">{student.attendanceRate}%</div>
            <p className="mt-1 font-mono text-[11px] text-[#585850]">
              Certification requires deliverables + defence
            </p>
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="mist">
          <CardContent className="p-5">
            <div className="font-mono text-[11px] font-bold uppercase text-[#2E302C]">
              Active Timetable
            </div>
            <div className="mt-2 font-display text-2xl font-bold uppercase">Block 01–02</div>
            <p className="mt-1 font-mono text-[11px] text-[#2E302C]">
              Published in 2-week blocks
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Chart + Upcoming Sessions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card shadow="subtle" borderWeight="thin" tone="surface" className="lg:col-span-7">
          <CardHeader className="border-b border-[#11110F]/20 bg-[#E6DCC5]/55">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase text-[#2457FF]">
                  Cohort Progress Visualization
                </div>
                <CardTitle>Weeks Completed by Phase (P I – P VIII)</CardTitle>
              </div>
              <Link to="/student/curriculum">
                <Button size="sm" variant="outline">
                  Manage Progress
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-5">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D7D4CC" />
                  <XAxis
                    dataKey="phase"
                    tick={{ fill: "#11110F", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#11110F", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  />
                  <Tooltip
                    contentStyle={{
                      border: "1.5px solid #11110F",
                      borderRadius: 0,
                      backgroundColor: "#FAF7EE",
                      fontFamily: "JetBrains Mono",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="total" name="Planned Weeks" fill="#D8E0D2" stroke="#11110F" />
                  <Bar dataKey="completed" name="Completed" fill="#FF5722" stroke="#11110F" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card shadow="subtle" borderWeight="thin" tone="surface" className="lg:col-span-5">
          <CardHeader className="border-b border-[#11110F]/20 bg-[#B8C9D9]/55">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase text-[#2457FF]">
                  Dynamic Timetable
                </div>
                <CardTitle>Upcoming Sessions</CardTitle>
              </div>
              <Link to="/student/schedule">
                <Button size="sm" variant="outline">
                  Full Schedule
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {upcomingSessions.map((sess) => (
              <div
                key={sess.id}
                className="border border-[#11110F]/25 bg-[#F3EEDF] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={sess.type === "learning" ? "mist" : "clay"}>
                    {sess.type === "learning" ? "1h Learning" : "2h Project Build"}
                  </Badge>
                  <span className="font-mono text-[11px] font-bold text-[#585850]">
                    {formatDate(sess.date)}
                  </span>
                </div>
                <div className="mt-2 font-display text-base font-bold leading-snug">
                  {sess.title}
                </div>
                <div className="mt-1.5 flex items-center gap-3 font-mono text-[11px] text-[#585850]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {sess.startTime}–{sess.endTime}
                  </span>
                  <span>· {sess.location}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Announcements + Deadlines & Milestones */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card shadow="none" borderWeight="thin" tone="surface" className="lg:col-span-6">
          <CardHeader className="border-b border-[#11110F]/20 bg-[#D8E0D2]/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#FF5722]" />
                <CardTitle>Recent Announcements</CardTitle>
              </div>
              <Link to="/student/announcements">
                <Button size="sm" variant="outline">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {recentAnnouncements.map((ann) => (
              <div key={ann.id} className="border border-[#11110F]/20 bg-[#F3EEDF]/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={
                      ann.priority === "urgent"
                        ? "orange"
                        : ann.priority === "high"
                        ? "blue"
                        : "default"
                    }
                  >
                    {ann.priority} · {ann.category}
                  </Badge>
                  <span className="font-mono text-[11px] text-[#585850]">
                    {formatDate(ann.date)}
                  </span>
                </div>
                <h4 className="mt-2 font-display text-base font-bold">{ann.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-[#585850]">{ann.summary}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="surface" className="lg:col-span-6">
          <CardHeader className="border-b border-[#11110F]/20 bg-[#E6DCC5]/70">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#2457FF]" />
              <CardTitle>Upcoming Deadlines & Capstone Milestones</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {COHORT_CONFIG.importantDates
              .filter((d) => d.status !== "completed")
              .slice(0, 3)
              .map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 border border-[#11110F]/25 bg-[#F0B7A4]/35 p-3"
                >
                  <div>
                    <div className="font-display text-sm font-bold uppercase">{d.label}</div>
                    <div className="text-xs text-[#2E302C]">{d.detail}</div>
                  </div>
                  <Badge variant="dark" className="shrink-0">
                    {d.date}
                  </Badge>
                </div>
              ))}

            <div className="border-t border-[#11110F]/20 pt-3">
              <div className="mb-2 font-mono text-[11px] font-bold uppercase text-[#2457FF]">
                Final 4-Week Capstone Trajectory
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {CAPSTONE_SCHEDULE.map((c) => (
                  <div key={c.weekLabel} className="border border-[#11110F]/20 bg-[#F3EEDF] p-2.5">
                    <div className="font-mono text-[10px] font-bold uppercase text-[#9A2E07]">
                      {c.weekLabel}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold">{c.milestone}</div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Cards — Calm varied organic surfaces */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Curriculum Explorer",
            desc: "Inspect all 16 weeks, deliverables & PyTorch/RAG/LangGraph topics.",
            to: "/student/curriculum",
            icon: BookOpen,
            bg: "bg-[#E6DCC5]/70",
          },
          {
            title: "Dynamic Schedule",
            desc: "View 2-week blocks, learning hours & CCF practical build labs.",
            to: "/student/schedule",
            icon: Calendar,
            bg: "bg-[#B8C9D9]/55",
          },
          {
            title: "Learning Resources",
            desc: "Curated NVIDIA, CS50, Stanford, DeepLearning.AI & Coursera links.",
            to: "/student/resources",
            icon: Library,
            bg: "bg-[#D8E0D2]/75",
          },
          {
            title: "Projects Showcase",
            desc: "Explore cohort & NeuraCET builds with repos and demos.",
            to: "/student/projects",
            icon: FolderGit2,
            bg: "bg-[#D9C6E5]/55",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className={`brutal-interactive flex flex-col justify-between border border-[#11110F]/40 p-5 ${card.bg}`}
            >
              <div>
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center border border-[#11110F] bg-[#FAF7EE]">
                  <Icon className="h-4 w-4 text-[#11110F]" />
                </div>
                <h3 className="font-display text-lg font-bold uppercase">{card.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#2E302C]">{card.desc}</p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-[#2457FF]">
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="flex items-center justify-between border border-[#11110F]/35 bg-[#D8E0D2] px-4 py-3 text-xs font-semibold text-[#11110F]">
        <span className="inline-flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[#11110F]" />
          Mark weeks complete inside the Curriculum Explorer to track your simulated cohort progress.
        </span>
        <Link to="/student/curriculum" className="font-mono font-bold uppercase text-[#2457FF] underline">
          Go to Curriculum →
        </Link>
      </div>
    </div>
  );
}
