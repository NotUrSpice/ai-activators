import { useEffect, useState } from "react";
import { Eye, Github, Linkedin, Search } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ApplicationStatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { applicationService } from "@/services/applicationService";
import type { Application, ApplicationStatus } from "@/types";
import { formatDate } from "@/utils/format";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "submitted",
  "screening_scheduled",
  "shortlisted",
  "selected",
  "waitlisted",
  "rejected",
];

export function AdminCandidatesPage() {
  const { notify } = useApp();
  const [candidates, setCandidates] = useState<Application[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ApplicationStatus>("all");
  const [selectedCandidate, setSelectedCandidate] = useState<Application | null>(null);
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [nextStatus, setNextStatus] = useState<ApplicationStatus>("submitted");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    applicationService.getApplications().then((data) => {
      if (!active) return;
      setCandidates(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const openProfile = (app: Application) => {
    setSelectedCandidate(app);
    setNextStatus(app.status);
    setReviewerNotes(app.reviewerNotes ?? "");
  };

  const handleSaveStatus = async () => {
    if (!selectedCandidate) return;
    const updated = await applicationService.updateApplicationStatus(
      selectedCandidate.id,
      nextStatus,
      reviewerNotes
    );
    setCandidates(updated);
    const refreshed = updated.find((a) => a.id === selectedCandidate.id) ?? null;
    setSelectedCandidate(refreshed);
    notify({
      title: "Candidate Status Updated",
      description: `${selectedCandidate.fullName} marked as ${nextStatus.replace("_", " ")}.`,
      variant: "success",
    });
  };

  const filtered = candidates.filter((c) => {
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-6">
        <Badge variant="navy" className="mb-2">
          Admissions Management · Mock CRUD
        </Badge>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
          Candidate Management
        </h1>
        <p className="mt-1 text-sm text-[#585850]">
          Filter applicants, inspect motivation & GitHub links, and simulate selection decisions.
        </p>

        <div className="mt-5 grid gap-3 border-t border-[#11110F]/15 pt-5 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#585850]" />
            <Input
              className="pl-9"
              placeholder="Search candidate name, CET email, or branch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              aria-label="Filter by status"
            >
              <option value="all">All Statuses ({candidates.length})</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st.replace("_", " ").toUpperCase()}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse border border-[#11110F]/20 bg-[#D7D4CC]" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Matching Candidates"
          description="Adjust your search query or status filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch("");
            setStatusFilter("all");
          }}
        />
      ) : (
        <Card shadow="none" borderWeight="thin" tone="surface">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#11110F]/25 bg-[#F3EEDF] font-mono text-xs font-bold uppercase">
                  <th className="p-3.5">Candidate</th>
                  <th className="p-3.5">Department & Sem</th>
                  <th className="p-3.5">Screening Score</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Submitted</th>
                  <th className="p-3.5 text-right">Profile</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr key={app.id} className="border-b border-[#11110F]/15 hover:bg-[#F3EEDF]/65">
                    <td className="p-3.5">
                      <div className="font-display text-sm font-bold">{app.fullName}</div>
                      <div className="font-mono text-[11px] text-[#585850]">{app.email}</div>
                    </td>
                    <td className="p-3.5 text-xs font-medium">
                      <div>{app.department}</div>
                      <div className="font-mono text-[11px] text-[#585850]">{app.semester}</div>
                    </td>
                    <td className="p-3.5 font-mono text-xs font-bold">
                      {app.screeningScore !== undefined ? (
                        <Badge variant={app.screeningScore >= 70 ? "techgreen" : "default"}>
                          {app.screeningScore}%
                        </Badge>
                      ) : (
                        <span className="text-[#585850]">Pending</span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <ApplicationStatusBadge status={app.status} />
                    </td>
                    <td className="p-3.5 font-mono text-xs text-[#585850]">
                      {formatDate(app.submittedAt)}
                    </td>
                    <td className="p-3.5 text-right">
                      <Button size="sm" variant="outline" onClick={() => openProfile(app)}>
                        <Eye className="h-3.5 w-3.5" /> Review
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
        open={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
        title={selectedCandidate?.fullName ?? ""}
        subtitle={
          selectedCandidate
            ? `${selectedCandidate.department} · ${selectedCandidate.semester}`
            : undefined
        }
      >
        {selectedCandidate && (
          <div className="space-y-4">
            <div className="grid gap-3 border border-[#11110F]/25 bg-[#F3EEDF] p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                  Email & Phone
                </span>
                <div className="font-semibold">{selectedCandidate.email}</div>
                <div>{selectedCandidate.phone}</div>
              </div>
              <div>
                <span className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                  Screening Score
                </span>
                <div className="font-display text-lg font-bold text-[#FF5722]">
                  {selectedCandidate.screeningScore !== undefined
                    ? `${selectedCandidate.screeningScore}%`
                    : "Not Attempted"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a href={selectedCandidate.githubUrl} target="_blank" rel="noreferrer">
                <Button size="sm" variant="outline">
                  <Github className="h-3.5 w-3.5" /> GitHub
                </Button>
              </a>
              <a href={selectedCandidate.linkedinUrl} target="_blank" rel="noreferrer">
                <Button size="sm" variant="outline">
                  <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                </Button>
              </a>
            </div>

            <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-3.5 text-xs">
              <div className="font-mono text-[10px] font-bold uppercase text-[#2457FF]">
                Prior Experience
              </div>
              <p className="mt-1 leading-relaxed">{selectedCandidate.priorExperience}</p>
              <div className="mt-3 font-mono text-[10px] font-bold uppercase text-[#9A2E07]">
                Motivation
              </div>
              <p className="mt-1 leading-relaxed">{selectedCandidate.motivation}</p>
            </div>

            <div className="space-y-3 border-t border-[#11110F]/20 pt-4">
              <div>
                <label className="mb-1 block font-mono text-xs font-bold uppercase">
                  Update Selection Status
                </label>
                <Select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as ApplicationStatus)}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st.replace("_", " ").toUpperCase()}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs font-bold uppercase">
                  Coordinator Review Notes
                </label>
                <Textarea
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  placeholder="Optional internal screening notes..."
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedCandidate(null)}>
                  Close
                </Button>
                <Button variant="primary" onClick={() => void handleSaveStatus()}>
                  Save Decision (Local)
                </Button>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
