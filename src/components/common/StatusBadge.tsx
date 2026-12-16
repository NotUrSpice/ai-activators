import { Badge } from "@/components/ui/badge";
import type { ApplicationStatus, ScreeningStatus } from "@/types";

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const map: Record<
    ApplicationStatus,
    { label: string; variant: "default" | "orange" | "blue" | "techgreen" | "ochre" | "clay" }
  > = {
    not_applied: { label: "Not Applied", variant: "default" },
    submitted: { label: "Submitted", variant: "blue" },
    screening_scheduled: { label: "Screening Scheduled", variant: "ochre" },
    shortlisted: { label: "Shortlisted", variant: "orange" },
    selected: { label: "Selected · Cohort 01", variant: "techgreen" },
    waitlisted: { label: "Waitlisted", variant: "default" },
    rejected: { label: "Not Selected", variant: "clay" },
  };
  const cfg = map[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function ScreeningStatusBadge({ status }: { status: ScreeningStatus }) {
  const map: Record<
    ScreeningStatus,
    { label: string; variant: "default" | "orange" | "blue" | "techgreen" | "ochre" }
  > = {
    not_eligible: { label: "Not Eligible", variant: "default" },
    eligible: { label: "Eligible · Ready", variant: "blue" },
    in_progress: { label: "In Progress", variant: "ochre" },
    submitted: { label: "Submitted", variant: "orange" },
    evaluated: { label: "Evaluated", variant: "techgreen" },
  };
  const cfg = map[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
