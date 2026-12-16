import { INITIAL_PROJECTS } from "@/data/projects";
import type { Project } from "@/types";
import { delay, loadFromStorage, saveToStorage } from "./storage";

const PROJECTS_KEY = "ai_activators_projects_v1";

export const projectService = {
  async getProjects(): Promise<Project[]> {
    await delay(60);
    return loadFromStorage<Project[]>(PROJECTS_KEY, INITIAL_PROJECTS);
  },

  async addProject(project: Omit<Project, "id">): Promise<Project[]> {
    await delay(100);
    const current = loadFromStorage<Project[]>(PROJECTS_KEY, INITIAL_PROJECTS);
    const created: Project = { ...project, id: `proj-${Date.now().toString(36)}` };
    const updated = [created, ...current];
    saveToStorage(PROJECTS_KEY, updated);
    return updated;
  },
};
