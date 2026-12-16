import { useState } from "react";
import { Github, Linkedin, Save, UserCheck } from "lucide-react";
import { ApplicationStatusBadge, ScreeningStatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { getInitials } from "@/utils/format";

export function ProfilePage() {
  const { student, updateStudent, notify } = useApp();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: student.fullName,
    email: student.email,
    phone: student.phone,
    college: student.college,
    department: student.department,
    semester: student.semester,
    githubUrl: student.githubUrl,
    linkedinUrl: student.linkedinUrl,
    motivation: student.motivation,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateStudent(form);
    setSaving(false);
    notify({
      title: "Student Profile Updated",
      description: "Changes persisted locally for this frontend session.",
      variant: "success",
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card shadow="subtle" borderWeight="thick" tone="beige">
        <CardContent className="p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center border-2 border-[#11110F] bg-[#FF5722] font-display text-2xl font-bold shadow-[3px_3px_0px_#11110F]">
                {getInitials(student.fullName)}
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold uppercase">{student.fullName}</h1>
                <p className="font-mono text-xs text-[#585850]">
                  {student.department} · {student.semester} · {student.cohortBatch}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <ApplicationStatusBadge status={student.applicationStatus} />
                  <ScreeningStatusBadge status={student.screeningStatus} />
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {student.githubUrl && (
                <a href={student.githubUrl} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="outline">
                    <Github className="h-4 w-4" /> GitHub
                  </Button>
                </a>
              )}
              {student.linkedinUrl && (
                <a href={student.linkedinUrl} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="secondary">
                    <Linkedin className="h-4 w-4" /> LinkedIn
                  </Button>
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card shadow="none" borderWeight="thin" tone="surface">
        <CardContent className="p-6">
          <div className="mb-5 flex items-center justify-between border-b border-[#11110F]/20 pb-3">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[#2457FF]" />
              <h2 className="font-display text-xl font-bold uppercase">
                Edit Profile & Cohort Details (Mock State)
              </h2>
            </div>
            <Badge variant="outline">{student.id}</Badge>
          </div>

          <form onSubmit={(e) => void handleSave(e)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                  Full Name
                </label>
                <Input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                  College Email
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                  Phone
                </label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                  College
                </label>
                <Input
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                  Department
                </label>
                <Input
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                  Semester
                </label>
                <Select
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                >
                  {["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                  GitHub URL
                </label>
                <Input
                  value={form.githubUrl}
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                  LinkedIn URL
                </label>
                <Input
                  value={form.linkedinUrl}
                  onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs font-bold uppercase">
                Cohort Learning Goal / Motivation
              </label>
              <Textarea
                value={form.motivation}
                onChange={(e) => setForm({ ...form, motivation: e.target.value })}
              />
            </div>

            <div className="flex justify-end border-t border-[#11110F]/20 pt-4">
              <Button type="submit" variant="primary" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Profile Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
