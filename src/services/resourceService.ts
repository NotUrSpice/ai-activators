import { INITIAL_RESOURCES } from "@/data/resources";
import type { Resource } from "@/types";
import { delay } from "./storage";

export const resourceService = {
  async getResources(): Promise<Resource[]> {
    await delay(50);
    return INITIAL_RESOURCES;
  },
};
