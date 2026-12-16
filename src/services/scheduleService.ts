import { INITIAL_SESSIONS } from "@/data/schedule";
import type { Session } from "@/types";
import { delay, loadFromStorage, saveToStorage } from "./storage";

const SESSIONS_KEY = "ai_activators_sessions_v1";

export const scheduleService = {
  async getSessions(): Promise<Session[]> {
    await delay(60);
    const sessions = loadFromStorage<Session[]>(SESSIONS_KEY, INITIAL_SESSIONS);
    return [...sessions].sort((a, b) => a.date.localeCompare(b.date));
  },

  async addSession(session: Omit<Session, "id">): Promise<Session[]> {
    await delay(120);
    const current = loadFromStorage<Session[]>(SESSIONS_KEY, INITIAL_SESSIONS);
    const created: Session = {
      ...session,
      id: `sess-${Date.now().toString(36)}`,
    };
    const updated = [...current, created].sort((a, b) => a.date.localeCompare(b.date));
    saveToStorage(SESSIONS_KEY, updated);
    return updated;
  },

  async updateSession(id: string, patch: Partial<Session>): Promise<Session[]> {
    await delay(100);
    const current = loadFromStorage<Session[]>(SESSIONS_KEY, INITIAL_SESSIONS);
    const updated = current
      .map((s) => (s.id === id ? { ...s, ...patch } : s))
      .sort((a, b) => a.date.localeCompare(b.date));
    saveToStorage(SESSIONS_KEY, updated);
    return updated;
  },

  async deleteSession(id: string): Promise<Session[]> {
    await delay(80);
    const current = loadFromStorage<Session[]>(SESSIONS_KEY, INITIAL_SESSIONS);
    const updated = current.filter((s) => s.id !== id);
    saveToStorage(SESSIONS_KEY, updated);
    return updated;
  },
};
