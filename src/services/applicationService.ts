import { DEFAULT_DEMO_STUDENT, INITIAL_APPLICATIONS } from "@/data/candidates";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { Application, ApplicationStatus, Student } from "@/types";
import { delay, loadFromStorage, saveToStorage } from "./storage";

const APPLICATIONS_KEY = "ai_activators_applications_v1";
const STUDENT_KEY = "ai_activators_active_student_v1";

export type ApplicationInput = Omit<Application, "id" | "status" | "submittedAt">;

function makeRefCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `AA-${suffix}`;
}

export const applicationService = {
  async getApplications(): Promise<Application[]> {
    await delay(80);
    return loadFromStorage<Application[]>(APPLICATIONS_KEY, INITIAL_APPLICATIONS);
  },

  async submitApplication(input: ApplicationInput): Promise<Application> {
    const refCode = makeRefCode();
    const submittedAt = new Date().toISOString().slice(0, 10);

    // Live Supabase database insert when configured via VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("applications").insert([
        {
          ref_code: refCode,
          full_name: input.fullName,
          email: input.email.toLowerCase(),
          phone: input.phone,
          college: input.college,
          department: input.department,
          semester: input.semester,
          github_url: input.githubUrl,
          linkedin_url: input.linkedinUrl,
          prior_experience: input.priorExperience,
          motivation: input.motivation,
          status: "submitted",
        },
      ]);

      if (error) {
        if (error.code === "23505") {
          throw new Error("An application with this email has already been submitted.");
        }
        throw new Error(error.message || "Could not save application to database.");
      }

      return {
        ...input,
        id: refCode,
        status: "submitted",
        submittedAt,
      };
    }

    // Fallback local mock persistence when Supabase keys are not yet configured
    await delay(220);
    const current = loadFromStorage<Application[]>(APPLICATIONS_KEY, INITIAL_APPLICATIONS);
    const created: Application = {
      ...input,
      id: refCode,
      status: "submitted",
      submittedAt,
    };
    const updated = [created, ...current];
    saveToStorage(APPLICATIONS_KEY, updated);

    const student = loadFromStorage<Student>(STUDENT_KEY, DEFAULT_DEMO_STUDENT);
    saveToStorage<Student>(STUDENT_KEY, {
      ...student,
      fullName: created.fullName,
      email: created.email,
      phone: created.phone,
      college: created.college,
      department: created.department,
      semester: created.semester,
      githubUrl: created.githubUrl,
      linkedinUrl: created.linkedinUrl,
      priorExperience: created.priorExperience,
      motivation: created.motivation,
      applicationStatus: "submitted",
      screeningStatus: "eligible",
    });

    return created;
  },

  async updateApplicationStatus(
    id: string,
    status: ApplicationStatus,
    reviewerNotes?: string
  ): Promise<Application[]> {
    await delay(100);
    const current = loadFromStorage<Application[]>(APPLICATIONS_KEY, INITIAL_APPLICATIONS);
    const updated = current.map((app) =>
      app.id === id
        ? { ...app, status, reviewerNotes: reviewerNotes ?? app.reviewerNotes }
        : app
    );
    saveToStorage(APPLICATIONS_KEY, updated);
    return updated;
  },

  async getActiveStudent(): Promise<Student> {
    await delay(60);
    return loadFromStorage<Student>(STUDENT_KEY, DEFAULT_DEMO_STUDENT);
  },

  async updateActiveStudent(patch: Partial<Student>): Promise<Student> {
    await delay(120);
    const current = loadFromStorage<Student>(STUDENT_KEY, DEFAULT_DEMO_STUDENT);
    const updated = { ...current, ...patch };
    saveToStorage(STUDENT_KEY, updated);
    return updated;
  },
};
