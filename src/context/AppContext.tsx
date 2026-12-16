import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_DEMO_STUDENT } from "@/data/candidates";
import { applicationService } from "@/services/applicationService";
import { loadFromStorage, saveToStorage } from "@/services/storage";
import type { Student, UserRole } from "@/types";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "error" | "warning";
}

interface AppContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  student: Student;
  refreshStudent: () => Promise<void>;
  updateStudent: (patch: Partial<Student>) => Promise<void>;
  toggleWeekCompleted: (weekId: string) => Promise<void>;
  toasts: ToastItem[];
  notify: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
}

const ROLE_KEY = "ai_activators_role_v1";

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(() =>
    loadFromStorage<UserRole>(ROLE_KEY, "public")
  );
  const [student, setStudent] = useState<Student>(DEFAULT_DEMO_STUDENT);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const setRole = useCallback((nextRole: UserRole) => {
    setRoleState(nextRole);
    saveToStorage(ROLE_KEY, nextRole);
  }, []);

  const refreshStudent = useCallback(async () => {
    const data = await applicationService.getActiveStudent();
    setStudent(data);
  }, []);

  useEffect(() => {
    void refreshStudent();
  }, [refreshStudent]);

  const updateStudent = useCallback(async (patch: Partial<Student>) => {
    const updated = await applicationService.updateActiveStudent(patch);
    setStudent(updated);
  }, []);

  const toggleWeekCompleted = useCallback(
    async (weekId: string) => {
      const currentSet = new Set(student.completedWeekIds);
      if (currentSet.has(weekId)) {
        currentSet.delete(weekId);
      } else {
        currentSet.add(weekId);
      }
      const nextIds = Array.from(currentSet);
      const updated = await applicationService.updateActiveStudent({
        completedWeekIds: nextIds,
        deliverablesCompleted: nextIds.length,
      });
      setStudent(updated);
    },
    [student.completedWeekIds]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `toast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        student,
        refreshStudent,
        updateStudent,
        toggleWeekCompleted,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
