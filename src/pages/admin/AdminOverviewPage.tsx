import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, ClipboardCheck, ShieldCheck, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { applicationService } from "@/services/applicationService";
import { curriculumService } from "@/services/curriculumService";
import { scheduleService } from "@/services/scheduleService";
import type { Application, Module, Session } from "@/types";

const PIE_COLORS = ["#A9C6B0", "#FF5722", "#2457FF", "#E6C96C", "#D7D4CC"];

export function AdminOverviewPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      applicationService.getApplications(),
      curriculumService.getModules(),
      scheduleService.getSessions(),
    ]).then(([apps, mods, sess]) => {
      if (!active) return;
      setApplications(apps);
      setModules(mods);
      setSessions(sess);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const totalApps = applications.length;
  const screeningRegistered = applications.filter(
    (a) => a.status !== "not_applied" && a.screeningScore !== undefined
  ).length;
  const selectedCount = applications.filter((a) => a.status === "selected").length;
  const shortlistedCount = applications.filter((a) => a.status === "shortlisted").length;

  const deptCounts = new Map<string, number>();
  applications.forEach((app) => {
    const shortDept = app.department
      .replace("Computer Science & Engineering", "CSE")
      .replace("Industrial Engineering", "IE")
      .replace("Electronics & Communication Engineering", "ECE")
      .replace("Electrical & Electronics Engineering", "EEE")
      .replace("Mechanical Engineering", "ME")
      .replace("Civil Engineering", "CE");
    deptCounts.set(shortDept, (deptCounts.get(shortDept) ?? 0) + 1);
  });
  const deptChart = Array.from(deptCounts.entries()).map(([dept, count]) => ({
    dept,
    count,
  }));

  const statusMap = new Map<string, number>();
  applications.forEach((a) => {
    statusMap.set(a.status, (statusMap.get(a.status) ?? 0) + 1);
  });
  const statusChart = Array.from(statusMap.entries()).map(([name, value]) => ({
    name: name.replace("_", " "),
    value,
  }));

  if (loading) {
    return <div className="h-64 animate-pulse border border-[#11110F]/20 bg-[#D7D4CC]" />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Neutral Graphite / Blueprint Navy Operational Header */}
      <div className="border border-[#11110F] bg-[#202321] p-6 text-[#F3EEDF]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <Badge variant="navy" className="mb-2">
              Coordinator Operations · Frontend Simulation
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              NeuraCET × CGPU Cohort Operations
            </h1>
            <p className="mt-1 text-sm text-[#B8C9D9]">
              Target intake: 35–40 students · {modules.length} curriculum weeks · {sessions.length}{" "}
              scheduled sessions across 2-week blocks.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/candidates">
              <Button variant="primary" size="sm">
                <Users className="h-4 w-4" /> Manage Candidates
              </Button>
            </Link>
            <Link to="/admin/announcements">
              <Button variant="secondary" size="sm">
                Post Announcement
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Neutral KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card shadow="none" borderWeight="thin" tone="surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase text-[#585850]">
              <span>Total Applications</span>
              <Users className="h-4 w-4 text-[#FF5722]" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold">{totalApps}</div>
            <div className="mt-1 font-mono text-[11px] text-[#585850]">
              Mock dataset + new submissions
            </div>
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase text-[#585850]">
              <span>Screening Completed</span>
              <ClipboardCheck className="h-4 w-4 text-[#2457FF]" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold">{screeningRegistered}</div>
            <div className="mt-1 font-mono text-[11px] text-[#2457FF]">
              Diagnostic score recorded
            </div>
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase text-[#585850]">
              <span>Selected Candidates</span>
              <CheckCircle2 className="h-4 w-4 text-[#343B36]" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold">{selectedCount}</div>
            <div className="mt-1 font-mono text-[11px] text-[#585850]">
              +{shortlistedCount} shortlisted in review
            </div>
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase text-[#585850]">
              <span>Cohort Seat Cap</span>
              <ShieldCheck className="h-4 w-4 text-[#11110F]" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold">35–40</div>
            <div className="mt-1 font-mono text-[11px] text-[#585850]">
              6 Months · 96 Guided Hrs
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card shadow="none" borderWeight="thin" tone="surface" className="lg:col-span-7">
          <CardHeader className="border-b border-[#11110F]/15 bg-[#F3EEDF]">
            <CardTitle>Applicants by Engineering Branch</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D7D4CC" />
                  <XAxis
                    dataKey="dept"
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
                  <Bar dataKey="count" name="Applicants" fill="#303D5B" stroke="#11110F" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="surface" className="lg:col-span-5">
          <CardHeader className="border-b border-[#11110F]/15 bg-[#F3EEDF]">
            <CardTitle>Selection Pipeline Distribution</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    stroke="#11110F"
                    strokeWidth={1.5}
                  >
                    {statusChart.map((_, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      border: "1px solid #11110F",
                      borderRadius: 0,
                      backgroundColor: "#FAF7EE",
                      fontFamily: "JetBrains Mono",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Admin Modules */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Candidate Pipeline", desc: "Review profiles & update statuses.", to: "/admin/candidates" },
          { title: "Curriculum Editor", desc: "Edit, add & reorder syllabus modules.", to: "/admin/curriculum" },
          { title: "Schedule Builder", desc: "Publish 2-week timetable sessions.", to: "/admin/schedule" },
          { title: "Screening Bank", desc: "Configure test window & MCQs.", to: "/admin/screening" },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex flex-col justify-between border border-[#11110F]/25 bg-[#FAF7EE] p-5 transition-colors hover:border-[#11110F] hover:bg-[#F3EEDF]"
          >
            <div>
              <h3 className="font-display text-lg font-bold uppercase">{item.title}</h3>
              <p className="mt-1 text-xs text-[#585850]">{item.desc}</p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-[#2457FF]">
              <span>Open</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
