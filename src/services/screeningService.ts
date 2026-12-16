import { INITIAL_QUESTIONS, INITIAL_SCREENING_CONFIG } from "@/data/screening";
import type { Question, ScreeningAttempt, ScreeningConfig } from "@/types";
import { delay, loadFromStorage, saveToStorage } from "./storage";

const CONFIG_KEY = "ai_activators_screening_config_v1";
const QUESTIONS_KEY = "ai_activators_screening_questions_v1";
const ATTEMPT_KEY = "ai_activators_screening_attempt_v1";

export const screeningService = {
  async getConfig(): Promise<ScreeningConfig> {
    await delay(50);
    return loadFromStorage<ScreeningConfig>(CONFIG_KEY, INITIAL_SCREENING_CONFIG);
  },

  async updateConfig(patch: Partial<ScreeningConfig>): Promise<ScreeningConfig> {
    await delay(90);
    const current = loadFromStorage<ScreeningConfig>(CONFIG_KEY, INITIAL_SCREENING_CONFIG);
    const updated = { ...current, ...patch };
    saveToStorage(CONFIG_KEY, updated);
    return updated;
  },

  async getQuestions(): Promise<Question[]> {
    await delay(60);
    return loadFromStorage<Question[]>(QUESTIONS_KEY, INITIAL_QUESTIONS);
  },

  async addQuestion(question: Omit<Question, "id">): Promise<Question[]> {
    await delay(100);
    const current = loadFromStorage<Question[]>(QUESTIONS_KEY, INITIAL_QUESTIONS);
    const created: Question = {
      ...question,
      id: `q-${String(current.length + 1).padStart(2, "0")}-${Date.now().toString(36)}`,
    };
    const updated = [...current, created];
    saveToStorage(QUESTIONS_KEY, updated);
    return updated;
  },

  async deleteQuestion(id: string): Promise<Question[]> {
    await delay(80);
    const current = loadFromStorage<Question[]>(QUESTIONS_KEY, INITIAL_QUESTIONS);
    const updated = current.filter((q) => q.id !== id);
    saveToStorage(QUESTIONS_KEY, updated);
    return updated;
  },

  getSavedAttempt(): ScreeningAttempt | null {
    return loadFromStorage<ScreeningAttempt | null>(ATTEMPT_KEY, null);
  },

  saveAttemptProgress(attempt: ScreeningAttempt): void {
    saveToStorage(ATTEMPT_KEY, attempt);
  },

  async submitAttempt(attempt: ScreeningAttempt): Promise<ScreeningAttempt> {
    await delay(180);
    const questions = loadFromStorage<Question[]>(QUESTIONS_KEY, INITIAL_QUESTIONS);
    const config = loadFromStorage<ScreeningConfig>(CONFIG_KEY, INITIAL_SCREENING_CONFIG);

    let correctCount = 0;
    questions.forEach((q) => {
      if (attempt.answers[q.id] === q.correctOptionIndex) {
        correctCount += 1;
      }
    });

    const total = questions.length || 1;
    const percentage = Math.round((correctCount / total) * 100);
    const finalized: ScreeningAttempt = {
      ...attempt,
      submittedAt: new Date().toISOString(),
      score: percentage,
      totalQuestions: total,
      passed: percentage >= config.passingPercentage,
    };
    saveToStorage(ATTEMPT_KEY, finalized);
    return finalized;
  },

  resetAttempt(): void {
    window.localStorage.removeItem(ATTEMPT_KEY);
  },
};
