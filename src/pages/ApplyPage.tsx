import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { ApplicationStatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/context/AppContext";
import { isSupabaseConfigured } from "@/lib/supabase";
import { applicationService } from "@/services/applicationService";
import type { Application } from "@/types";
import { cn } from "@/utils/cn";

const ENABLE_PORTALS = import.meta.env.VITE_ENABLE_PORTALS === "true";

const STEPS = [
  { id: 1, title: "Personal & Academic", short: "Academic" },
  { id: 2, title: "Profiles & Background", short: "Profiles" },
  { id: 3, title: "Motivation & Review", short: "Review" },
];

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Industrial Engineering",
  "Electronics & Communication Engineering",
  "Electrical & Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Applied Electronics & Instrumentation",
  "Architecture",
];

const SEMESTERS = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"];

export function ApplyPage() {
  const { notify, refreshStudent, setRole } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<Application | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    college: "College of Engineering Trivandrum (CET)",
    department: "Computer Science & Engineering",
    semester: "S4",
    githubUrl: "",
    linkedinUrl: "",
    priorExperience: "",
    motivation: "",
  });

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1) {
      if (form.fullName.trim().length < 2) {
        nextErrors.fullName = "Please enter your full name.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        nextErrors.email = "Enter a valid college email address (e.g., name@cet.ac.in).";
      }
      if (!/^[+\d\s-]{8,16}$/.test(form.phone.trim())) {
        nextErrors.phone = "Enter a valid 10-digit phone number.";
      }
      if (!form.college.trim()) {
        nextErrors.college = "College name is required.";
      }
    }

    if (targetStep === 2) {
      if (form.githubUrl.trim() && !form.githubUrl.trim().startsWith("http")) {
        nextErrors.githubUrl = "Include https:// (e.g., https://github.com/username).";
      }
      if (form.linkedinUrl.trim() && !form.linkedinUrl.trim().startsWith("http")) {
        nextErrors.linkedinUrl = "Include https:// (e.g., https://linkedin.com/in/username).";
      }
    }

    if (targetStep === 3) {
      if (form.motivation.trim().length < 25) {
        nextErrors.motivation =
          "Share at least a couple of sentences (25+ characters) about why you want to join.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(3, s + 1));
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      notify({
        title: "Missing Required Details",
        description: "Please review highlighted fields before submitting.",
        variant: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const record = await applicationService.submitApplication({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        college: form.college.trim(),
        department: form.department,
        semester: form.semester,
        githubUrl: form.githubUrl.trim() || "https://github.com/pending-setup",
        linkedinUrl: form.linkedinUrl.trim() || "https://linkedin.com/in/pending-setup",
        priorExperience:
          form.priorExperience.trim() || "Beginner — no prior AI/ML experience yet.",
        motivation: form.motivation.trim(),
      });
      await refreshStudent();
      setSubmittedRecord(record);
      notify({
        title: "Application Submitted",
        description: isSupabaseConfigured
          ? `Reference ${record.id.toUpperCase()} saved to database.`
          : `Application ${record.id.toUpperCase()} recorded locally.`,
        variant: "success",
      });
    } catch (err) {
      notify({
        title: "Submission Failed",
        description:
          err instanceof Error ? err.message : "Could not save your application.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <div className="bg-dots-cream min-h-[calc(100vh-72px)] py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Card shadow="orange" borderWeight="thick" tone="surface">
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#11110F]/25 pb-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center border border-[#11110F] bg-[#A9C6B0]">
                    <CheckCircle2 className="h-6 w-6 text-[#11110F]" />
                  </div>
                  <div>
                    <div className="font-mono text-xs font-bold uppercase text-[#585850]">
                      Reference ID · {submittedRecord.id.toUpperCase()}
                    </div>
                    <h1 className="font-display text-2xl font-bold uppercase sm:text-3xl">
                      Application Received
                    </h1>
                  </div>
                </div>
                <ApplicationStatusBadge status={submittedRecord.status} />
              </div>

              <div className="mt-6 border border-[#11110F]/35 bg-[#B8C9D9]/55 p-4 text-sm text-[#11110F]">
                {isSupabaseConfigured ? (
                  <>
                    <strong>Confirmed:</strong> Your application is saved in our cohort database.
                    Screening test instructions will be sent to{" "}
                    <strong>{submittedRecord.email}</strong> on or before 15 Jan 2027.
                  </>
                ) : (
                  <>
                    <strong>Local Mode:</strong> Saved in browser storage for preview. Add
                    Supabase keys in <code>.env.local</code> to store live submissions.
                  </>
                )}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="border border-[#11110F]/30 bg-[#E6DCC5]/70 p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                    Applicant
                  </div>
                  <div className="mt-1 font-display text-lg font-bold">
                    {submittedRecord.fullName}
                  </div>
                  <div className="text-xs text-[#585850]">{submittedRecord.email}</div>
                </div>
                <div className="border border-[#11110F]/30 bg-[#D8E0D2]/70 p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                    Academic Unit
                  </div>
                  <div className="mt-1 font-display text-lg font-bold">
                    {submittedRecord.semester} · {submittedRecord.department}
                  </div>
                  <div className="text-xs text-[#585850]">{submittedRecord.college}</div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {ENABLE_PORTALS && (
                  <>
                    <Button
                      variant="primary"
                      onClick={() => {
                        setRole("student");
                        navigate("/student/screening");
                      }}
                    >
                      Proceed to Screening Portal
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setRole("student");
                        navigate("/student");
                      }}
                    >
                      Open Student Dashboard
                    </Button>
                  </>
                )}
                <Link to="/">
                  <Button variant="primary">Back to Home</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-dots-cream min-h-[calc(100vh-72px)] py-10 lg:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="blue" className="mb-2">
              Cohort 01 Application · NeuraCET × CGPU SW
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-5xl">
              Apply to AI Activators
            </h1>
            <p className="mt-2 max-w-2xl text-sm font-medium text-[#585850]">
              Beginner-friendly intake (35–40 seats). Prior AI experience is{" "}
              <strong>not mandatory</strong> — commitment to 3 hrs/week is what counts.
            </p>
          </div>
          <Link to="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Overview
            </Button>
          </Link>
        </div>

        <Card shadow="none" borderWeight="thin" tone="beige" className="mb-6">
          <CardContent className="p-5">
            <div className="mb-3 flex items-center justify-between font-mono text-xs font-bold uppercase">
              <span>
                Step {step} of {STEPS.length} — {STEPS[step - 1].title}
              </span>
              <span>{Math.round((step / STEPS.length) * 100)}%</span>
            </div>
            <Progress value={(step / STEPS.length) * 100} tone="orange" />
            <div className="mt-4 grid grid-cols-3 gap-2">
              {STEPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id < step) setStep(s.id);
                  }}
                  className={cn(
                    "border border-[#11110F]/45 px-3 py-2 text-left font-mono text-[11px] font-bold uppercase transition-colors",
                    step === s.id
                      ? "border-[#11110F] bg-[#FF5722] text-[#11110F]"
                      : s.id < step
                      ? "bg-[#A9C6B0] text-[#11110F]"
                      : "bg-[#FAF7EE] text-[#585850]"
                  )}
                >
                  0{s.id}. {s.short}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card shadow="brutal" borderWeight="thick" tone="surface">
          <CardContent className="p-6 sm:p-8">
            {step === 1 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 border-b border-[#11110F]/25 pb-3">
                  <UserCheck className="h-5 w-5 text-[#FF5722]" />
                  <h2 className="font-display text-xl font-bold uppercase">
                    Personal & Academic Details
                  </h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                      Full Name *
                    </label>
                    <Input
                      placeholder="e.g. Aditya Krishnan"
                      value={form.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                    />
                    {errors.fullName && (
                      <p className="mt-1 font-mono text-[11px] font-bold text-[#C93B2B]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                      College Email *
                    </label>
                    <Input
                      type="email"
                      placeholder="e.g. aditya25@cet.ac.in"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                    />
                    {errors.email && (
                      <p className="mt-1 font-mono text-[11px] font-bold text-[#C93B2B]">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                      Phone Number (WhatsApp) *
                    </label>
                    <Input
                      placeholder="+91 98470 00000"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                    />
                    {errors.phone && (
                      <p className="mt-1 font-mono text-[11px] font-bold text-[#C93B2B]">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                      College *
                    </label>
                    <Input
                      value={form.college}
                      onChange={(e) => updateField("college", e.target.value)}
                    />
                    {errors.college && (
                      <p className="mt-1 font-mono text-[11px] font-bold text-[#C93B2B]">
                        {errors.college}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                      Department *
                    </label>
                    <Select
                      value={form.department}
                      onChange={(e) => updateField("department", e.target.value)}
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                      Current Semester *
                    </label>
                    <Select
                      value={form.semester}
                      onChange={(e) => updateField("semester", e.target.value)}
                    >
                      {SEMESTERS.map((sem) => (
                        <option key={sem} value={sem}>
                          {sem}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 border-b border-[#11110F]/25 pb-3">
                  <Sparkles className="h-5 w-5 text-[#2457FF]" />
                  <h2 className="font-display text-xl font-bold uppercase">
                    Developer Profiles & Prior Experience
                  </h2>
                </div>

                <div className="border border-[#11110F]/35 bg-[#D8E0D2] p-3.5 text-xs font-medium text-[#11110F]">
                  <strong>Beginner-Friendly Policy:</strong> No prior AI/ML projects or GitHub
                  portfolio are required to apply. Share what you have so mentors can calibrate
                  Week 1 labs.
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                      GitHub Profile (Optional)
                    </label>
                    <Input
                      placeholder="https://github.com/username"
                      value={form.githubUrl}
                      onChange={(e) => updateField("githubUrl", e.target.value)}
                    />
                    {errors.githubUrl && (
                      <p className="mt-1 font-mono text-[11px] font-bold text-[#C93B2B]">
                        {errors.githubUrl}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                      LinkedIn Profile (Optional)
                    </label>
                    <Input
                      placeholder="https://linkedin.com/in/username"
                      value={form.linkedinUrl}
                      onChange={(e) => updateField("linkedinUrl", e.target.value)}
                    />
                    {errors.linkedinUrl && (
                      <p className="mt-1 font-mono text-[11px] font-bold text-[#C93B2B]">
                        {errors.linkedinUrl}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                    Prior Programming / AI Experience (Optional)
                  </label>
                  <Textarea
                    placeholder="Tell us about any Python/C/web coursework, CS50, or write 'Complete beginner eager to learn'..."
                    value={form.priorExperience}
                    onChange={(e) => updateField("priorExperience", e.target.value)}
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-[#11110F]/25 pb-3">
                  <ClipboardCheck className="h-5 w-5 text-[#FF5722]" />
                  <h2 className="font-display text-xl font-bold uppercase">
                    Motivation & Application Review
                  </h2>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                    Why do you want to join AI Activators? *
                  </label>
                  <Textarea
                    placeholder="What problems do you hope to build solutions for over the next 6 months?"
                    value={form.motivation}
                    onChange={(e) => updateField("motivation", e.target.value)}
                  />
                  {errors.motivation && (
                    <p className="mt-1 font-mono text-[11px] font-bold text-[#C93B2B]">
                      {errors.motivation}
                    </p>
                  )}
                </div>

                <div className="border border-[#11110F]/35 bg-[#E6DCC5]/70 p-4">
                  <div className="mb-3 font-mono text-xs font-bold uppercase text-[#2457FF]">
                    Review Summary Before Submission
                  </div>
                  <div className="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                        Name & Email
                      </span>
                      <div className="font-semibold">{form.fullName || "—"}</div>
                      <div className="text-xs text-[#585850]">{form.email || "—"}</div>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                        Branch & Semester
                      </span>
                      <div className="font-semibold">
                        {form.semester} · {form.department}
                      </div>
                      <div className="text-xs text-[#585850]">{form.phone || "—"}</div>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                        GitHub
                      </span>
                      <div className="truncate text-xs font-medium">
                        {form.githubUrl || "Will configure in Week 1"}
                      </div>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                        LinkedIn
                      </span>
                      <div className="truncate text-xs font-medium">
                        {form.linkedinUrl || "Not provided"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-[#11110F]/25 pt-5">
              <Button
                type="button"
                variant="outline"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>

              {step < 3 ? (
                <Button type="button" variant="primary" onClick={handleNext}>
                  Next Step
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                >
                  {submitting ? "Submitting..." : "Confirm & Submit Application"}
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
