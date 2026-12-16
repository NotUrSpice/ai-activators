import { INITIAL_MODULES } from "@/data/syllabus";
import type { Module } from "@/types";
import { delay, loadFromStorage, saveToStorage } from "./storage";

const MODULES_KEY = "ai_activators_modules_v1";

export const curriculumService = {
  async getModules(): Promise<Module[]> {
    await delay(60);
    const modules = loadFromStorage<Module[]>(MODULES_KEY, INITIAL_MODULES);
    return [...modules].sort((a, b) => a.order - b.order);
  },

  async addModule(module: Omit<Module, "id" | "order">): Promise<Module[]> {
    await delay(120);
    const current = loadFromStorage<Module[]>(MODULES_KEY, INITIAL_MODULES);
    const nextOrder = current.length + 1;
    const created: Module = {
      ...module,
      id: `week-${String(nextOrder).padStart(2, "0")}-${Date.now().toString(36)}`,
      order: nextOrder,
    };
    const updated = [...current, created];
    saveToStorage(MODULES_KEY, updated);
    return updated;
  },

  async updateModule(id: string, patch: Partial<Module>): Promise<Module[]> {
    await delay(100);
    const current = loadFromStorage<Module[]>(MODULES_KEY, INITIAL_MODULES);
    const updated = current.map((m) => (m.id === id ? { ...m, ...patch } : m));
    saveToStorage(MODULES_KEY, updated);
    return [...updated].sort((a, b) => a.order - b.order);
  },

  async reorderModule(id: string, direction: "up" | "down"): Promise<Module[]> {
    await delay(60);
    const sorted = [...loadFromStorage<Module[]>(MODULES_KEY, INITIAL_MODULES)].sort(
      (a, b) => a.order - b.order
    );
    const idx = sorted.findIndex((m) => m.id === id);
    if (idx === -1) return sorted;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return sorted;

    const copy = [...sorted];
    const temp = copy[idx];
    copy[idx] = copy[swapIdx];
    copy[swapIdx] = temp;

    const reindexed = copy.map((m, i) => ({ ...m, order: i + 1 }));
    saveToStorage(MODULES_KEY, reindexed);
    return reindexed;
  },

  async resetToSyllabusDefault(): Promise<Module[]> {
    saveToStorage(MODULES_KEY, INITIAL_MODULES);
    return INITIAL_MODULES;
  },
};
