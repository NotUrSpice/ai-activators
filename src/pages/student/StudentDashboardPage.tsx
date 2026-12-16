import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, BookOpen, Calendar, ClipboardCheck, Clock } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/context/AppContext";
import { COHORT_CONFIG } from "@/data/cohortConfig";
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

  const upcomingSessions = sessions.filter((s) => s.status !== "completed").slice(0, 2);
  const recentAnnouncements = announcements.slice(0, 2);
  const nextDeadlines = COHORT_CONFIG.importantDates
    .filter((d) => d.status !== "completed")
    .slice(0, 3);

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
        <div className="h-28 animate-pulse border border-[#11110F]/20 bg-[#E6DCC5]" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-32 animate-pulse border border-[#11110F]/20 bg-[#E6DCC5]" />
          <div className="h-32 animate-pulse border border-[#11110F]/20 bg-[#E6DCC5]" />
          <div className="h-32 animate-pulse border border-[#11110F]/20 bg-[#E6DCC5]" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Clean Welcome Header */}
      <div className="flex flex-col justify-between gap-4 border border-[#11110F]/30 bg-[#FAF7EE] p-6 sm:flex-row sm:items-center">
        <div>
          <Badge variant="techgreen">
            {student.cohortBatch.split(" · ")[0]} • {student.applicationStatus.replace("_", " ")} •{" "}
            {student.semester}
          </Badge>
          <h1 className="mt-2.5 font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
            Welcome back, {student.fullName}
          </h1>
          <p className="mt-0.5 text-xs text-[#585850]">
            {student.department} · {student.college}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/student/screening">
            <Button variant="primary" size="sm">
              <ClipboardCheck className="h-4 w-4" />
              Screening
            </Button>
          </Link>
          <Link to="/student/curriculum">
            <Button variant="outline" size="sm">
              <BookOpen className="h-4 w-4" />
              Syllabus
            </Button>
          </Link>
        </div>
      </div>

      {/* 3 Crisp KPI Tiles */}
      <div className="grid gap-4 sm:grid-cols-3">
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
              2-Week Timetable Blocks
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Progress Chart + Key Dates */}
        <div className="space-y-6 lg:col-span-7">
          <Card shadow="none" borderWeight="thin" tone="surface">
            <CardHeader className="border-b border-[#11110F]/15 bg-[#F3EEDF]/60">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg uppercase">Phase Progress (P I – P VIII)</CardTitle>
                <Link
                  to="/student/curriculum"
                  className="font-mono text-xs font-bold uppercase text-[#2457FF] underline"
                >
                  Open Curriculum →
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              <div className="h-56 w-full">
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
                        border: "1px solid #11110F",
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

          <Card shadow="none" borderWeight="thin" tone="surface">
            <CardHeader className="border-b border-[#11110F]/15 bg-[#F3EEDF]/60">
              <CardTitle className="text-lg uppercase">Upcoming Deadlines</CardTitle>
            </CardHeader>
            <div className="divide-y divide-[#11110F]/15">
              {nextDeadlines.map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="text-sm font-semibold text-[#11110F]">{d.label}</div>
                  <Badge variant="outline">{d.date}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: Upcoming Sessions + Recent Notices */}
        <div className="space-y-6 lg:col-span-5">
          <Card shadow="none" borderWeight="thin" tone="surface">
            <CardHeader className="border-b border-[#11110F]/15 bg-[#B8C9D9]/45">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#2457FF]" />
                  <CardTitle className="text-lg uppercase">Upcoming Sessions</CardTitle>
                </div>
                <Link
                  to="/student/schedule"
                  className="font-mono text-xs font-bold uppercase text-[#2457FF] underline"
                >
                  Schedule →
                </Link>
              </div>
            </CardHeader>
            <div className="divide-y divide-[#11110F]/15">
              {upcomingSessions.map((sess) => (
                <Link
                  key={sess.id}
                  to="/student/schedule"
                  className="block px-5 py-3.5 transition-colors hover:bg-[#F3EEDF]"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#585850]">
                    <span className="font-bold text-[#2457FF]">
                      W{String(sess.weekNumber).padStart(2, "0")} · {formatDate(sess.date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {sess.startTime}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-[#11110F]">
                    {sess.title}
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <Card shadow="none" borderWeight="thin" tone="surface">
            <CardHeader className="border-b border-[#11110F]/15 bg-[#D8E0D2]/55">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#FF5722]" />
                  <CardTitle className="text-lg uppercase">Recent Announcements</CardTitle>
                </div>
                <Link
                  to="/student/announcements"
                  className="font-mono text-xs font-bold uppercase text-[#2457FF] underline"
                >
                  View All →
                </Link>
              </div>
            </CardHeader>
            <div className="divide-y divide-[#11110F]/15">
              {recentAnnouncements.map((ann) => (
                <Link
                  key={ann.id}
                  to="/student/announcements"
                  className="block px-5 py-3.5 transition-colors hover:bg-[#F3EEDF]"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#585850]">
                    <span className="font-bold uppercase text-[#FF5722]">{ann.category}</span>
                    <span>{formatDate(ann.date)}</span>
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-[#11110F]">
                    {ann.title}
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
