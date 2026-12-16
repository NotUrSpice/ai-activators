import { useEffect, useState } from "react";
import { Calendar as CalendarIcon, Clock, ExternalLink, List, MapPin, User } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { scheduleService } from "@/services/scheduleService";
import type { Session } from "@/types";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";

export function SchedulePage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [typeFilter, setTypeFilter] = useState<"all" | Session["type"]>("all");
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    scheduleService.getSessions().then((data) => {
      if (!active) return;
      setSessions(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = sessions.filter((s) => typeFilter === "all" || s.type === typeFilter);

  const blockGroups = new Map<string, { blockTitle: string; items: Session[] }>();
  filtered.forEach((sess) => {
    const group = blockGroups.get(sess.blockId) ?? {
      blockTitle: sess.blockTitle,
      items: [],
    };
    group.items.push(sess);
    blockGroups.set(sess.blockId, group);
  });

  const renderSessionTypeBadge = (type: Session["type"]) => {
    if (type === "learning") return <Badge variant="mist">1h Structured Learning</Badge>;
    if (type === "project_building") return <Badge variant="clay">2h Project Building</Badge>;
    return <Badge variant="dark">Engineering Review Lab</Badge>;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border-2 border-[#11110F] bg-[#FAF7EE] p-6 shadow-[4px_4px_0px_#11110F]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Badge variant="blue" className="mb-2">
              Dynamic 2-Week Timetable Blocks
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Cohort Schedule
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#585850]">
              Timetables are published in two-week blocks (3 hours/week: 1 hr structured learning +
              2 hrs practical project building). Click any session to inspect resources and details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-[#11110F] bg-[#E6DCC5] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase",
                  viewMode === "calendar" ? "bg-[#FF5722] text-[#11110F]" : "text-[#2E302C]"
                )}
              >
                <CalendarIcon className="h-3.5 w-3.5" />
                Block Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase",
                  viewMode === "list" ? "bg-[#FF5722] text-[#11110F]" : "text-[#2E302C]"
                )}
              >
                <List className="h-3.5 w-3.5" />
                List View
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#11110F]/20 pt-4">
          {[
            { id: "all", label: "All Sessions" },
            { id: "learning", label: "Learning Sessions (1h)" },
            { id: "project_building", label: "Project Building (2h)" },
            { id: "review_lab", label: "Review Labs" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTypeFilter(f.id as typeof typeFilter)}
              className={cn(
                "border px-3 py-1.5 font-mono text-[11px] font-bold uppercase",
                typeFilter === f.id
                  ? "border-[#11110F] bg-[#11110F] text-[#F3EEDF]"
                  : "border-[#11110F]/35 bg-[#F3EEDF] text-[#11110F] hover:bg-[#E6DCC5]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Sessions in Filter"
          description="Adjust your session type filter to view published timetable blocks."
          actionLabel="Show All Sessions"
          onAction={() => setTypeFilter("all")}
        />
      ) : viewMode === "calendar" ? (
        <div className="space-y-6">
          {Array.from(blockGroups.entries()).map(([blockId, group]) => (
            <div key={blockId} className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#11110F]/30 pb-2">
                <h2 className="font-display text-xl font-bold uppercase">{group.blockTitle}</h2>
                <Badge variant="outline">{group.items.length} Sessions</Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {group.items.map((sess) => (
                  <Card
                    key={sess.id}
                    shadow="none"
                    borderWeight="thin"
                    tone={sess.type === "learning" ? "surface" : "beige"}
                    className="brutal-interactive cursor-pointer"
                    onClick={() => setActiveSession(sess)}
                  >
                    <CardContent className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {renderSessionTypeBadge(sess.type)}
                        <Badge variant={sess.status === "completed" ? "techgreen" : "ochre"}>
                          {sess.status}
                        </Badge>
                      </div>
                      <div className="mt-3 font-mono text-xs font-bold uppercase text-[#585850]">
                        Week {String(sess.weekNumber).padStart(2, "0")} · {formatDate(sess.date)} ·{" "}
                        {sess.startTime}–{sess.endTime}
                      </div>
                      <h3 className="mt-1 font-display text-xl font-bold leading-snug">
                        {sess.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#585850]">
                        {sess.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-[#11110F]/20 pt-3 font-mono text-[11px] font-bold">
                        <span className="inline-flex items-center gap-1 text-[#2457FF]">
                          <MapPin className="h-3.5 w-3.5" /> {sess.location}
                        </span>
                        <span className="underline">Details →</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card shadow="none" borderWeight="thin" tone="surface">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#11110F]/30 bg-[#E6DCC5] font-mono text-xs font-bold uppercase">
                  <th className="p-3.5">Date & Time</th>
                  <th className="p-3.5">Week</th>
                  <th className="p-3.5">Session</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sess) => (
                  <tr
                    key={sess.id}
                    className="border-b border-[#11110F]/15 hover:bg-[#F3EEDF]"
                  >
                    <td className="p-3.5 font-mono text-xs">
                      <div className="font-bold">{formatDate(sess.date)}</div>
                      <div className="text-[#585850]">
                        {sess.startTime}–{sess.endTime}
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-xs font-bold">
                      W{String(sess.weekNumber).padStart(2, "0")}
                    </td>
                    <td className="p-3.5">
                      <div className="font-display text-sm font-bold">{sess.title}</div>
                      <div className="text-xs text-[#585850]">{sess.location}</div>
                    </td>
                    <td className="p-3.5">{renderSessionTypeBadge(sess.type)}</td>
                    <td className="p-3.5">
                      <Badge variant={sess.status === "completed" ? "techgreen" : "ochre"}>
                        {sess.status}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-right">
                      <Button size="sm" variant="outline" onClick={() => setActiveSession(sess)}>
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog
        open={Boolean(activeSession)}
        onClose={() => setActiveSession(null)}
        title={activeSession?.title ?? ""}
        subtitle={
          activeSession
            ? `${activeSession.blockTitle} · Week ${activeSession.weekNumber}`
            : undefined
        }
      >
        {activeSession && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {renderSessionTypeBadge(activeSession.type)}
              <Badge variant={activeSession.status === "completed" ? "techgreen" : "ochre"}>
                {activeSession.status}
              </Badge>
              <Badge variant="outline">{activeSession.mode}</Badge>
            </div>

            <div className="grid gap-3 border border-[#11110F]/30 bg-[#F3EEDF] p-4 font-mono text-xs sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#FF5722]" />
                <span>
                  {formatDate(activeSession.date)} ({activeSession.startTime}–
                  {activeSession.endTime})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#2457FF]" />
                <span>{activeSession.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#11110F]" />
                <span>{activeSession.instructor}</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#2E302C]">{activeSession.description}</p>

            <div>
              <div className="mb-2 font-mono text-xs font-bold uppercase text-[#2457FF]">
                Session Resources & Links
              </div>
              {activeSession.resourceLinks.length === 0 ? (
                <p className="text-xs text-[#585850]">
                  Resource links will be attached prior to session kickoff.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {activeSession.resourceLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#11110F] bg-[#FAF7EE] px-3 py-2 font-mono text-xs font-bold hover:bg-[#FF5722]"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
