import { INITIAL_ANNOUNCEMENTS } from "@/data/announcements";
import type { Announcement } from "@/types";
import { delay, loadFromStorage, saveToStorage } from "./storage";

const ANNOUNCEMENTS_KEY = "ai_activators_announcements_v1";

export const announcementService = {
  async getAnnouncements(includeDrafts = false): Promise<Announcement[]> {
    await delay(60);
    const all = loadFromStorage<Announcement[]>(ANNOUNCEMENTS_KEY, INITIAL_ANNOUNCEMENTS);
    const sorted = [...all].sort((a, b) => b.date.localeCompare(a.date));
    return includeDrafts ? sorted : sorted.filter((a) => a.published);
  },

  async createAnnouncement(
    input: Omit<Announcement, "id" | "readByIds">
  ): Promise<Announcement[]> {
    await delay(100);
    const current = loadFromStorage<Announcement[]>(
      ANNOUNCEMENTS_KEY,
      INITIAL_ANNOUNCEMENTS
    );
    const created: Announcement = {
      ...input,
      id: `ann-${Date.now().toString(36)}`,
      readByIds: [],
    };
    const updated = [created, ...current];
    saveToStorage(ANNOUNCEMENTS_KEY, updated);
    return updated;
  },

  async updateAnnouncement(
    id: string,
    patch: Partial<Announcement>
  ): Promise<Announcement[]> {
    await delay(90);
    const current = loadFromStorage<Announcement[]>(
      ANNOUNCEMENTS_KEY,
      INITIAL_ANNOUNCEMENTS
    );
    const updated = current.map((a) => (a.id === id ? { ...a, ...patch } : a));
    saveToStorage(ANNOUNCEMENTS_KEY, updated);
    return updated;
  },

  async toggleRead(id: string, studentId: string, markRead: boolean): Promise<Announcement[]> {
    await delay(40);
    const current = loadFromStorage<Announcement[]>(
      ANNOUNCEMENTS_KEY,
      INITIAL_ANNOUNCEMENTS
    );
    const updated = current.map((a) => {
      if (a.id !== id) return a;
      const set = new Set(a.readByIds);
      if (markRead) set.add(studentId);
      else set.delete(studentId);
      return { ...a, readByIds: Array.from(set) };
    });
    saveToStorage(ANNOUNCEMENTS_KEY, updated);
    return updated;
  },
};
