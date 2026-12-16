import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { applicationService } from "@/services/applicationService";
import { screeningService } from "@/services/screeningService";
import type { Application, Question, ScreeningConfig } from "@/types";

export function AdminScreeningPage() {
  const { notify } = useApp();
  const [config, setConfig] = useState<ScreeningConfig | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [candidates, setCandidates] = useState<Application[]>([]);
  const [addOpen, setAddOpen] = useState(false);

  const [newQ, setNewQ] = useState({
    prompt: "",
    category: "Python & Logic" as Question["category"],
    difficulty: "Applied" as Question["difficulty"],
    optA: "",
    optB: "",
    optC: "",
    optD: "",
    correctOptionIndex: 0,
    explanation: "",
  });

  useEffect(() => {
    Promise.all([
      screeningService.getConfig(),
      screeningService.getQuestions(),
      applicationService.getApplications(),
    ]).then(([cfg, qs, apps]) => {
      setConfig(cfg);
      setQuestions(qs);
      setCandidates(apps);
    });
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    const updated = await screeningService.updateConfig(config);
    setConfig(updated);
    notify({
      title: "Screening Configuration Saved",
      description: `Window is ${updated.isWindowOpen ? "OPEN" : "CLOSED"} · ${
        updated.durationMinutes
      } mins.`,
      variant: "success",
    });
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await screeningService.addQuestion({
      prompt: newQ.prompt,
      category: newQ.category,
      difficulty: newQ.difficulty,
      options: [newQ.optA, newQ.optB, newQ.optC, newQ.optD],
      correctOptionIndex: Number(newQ.correctOptionIndex),
      explanation: newQ.explanation,
    });
    setQuestions(updated);
    setAddOpen(false);
    setNewQ({
      prompt: "",
      category: "Python & Logic",
      difficulty: "Applied",
      optA: "",
      optB: "",
      optC: "",
      optD: "",
      correctOptionIndex: 0,
      explanation: "",
    });
    notify({ title: "Question Added to Bank", variant: "success" });
  };

  const handleDeleteQuestion = async (id: string) => {
    const updated = await screeningService.deleteQuestion(id);
    setQuestions(updated);
    notify({ title: "Question Removed", variant: "info" });
  };

  if (!config) {
    return <div className="h-56 animate-pulse border border-[#11110F]/20 bg-[#D7D4CC]" />;
  }

  const scoredCandidates = candidates.filter((c) => c.screeningScore !== undefined);
  const avgScore = scoredCandidates.length
    ? Math.round(
        scoredCandidates.reduce((acc, c) => acc + (c.screeningScore ?? 0), 0) /
          scoredCandidates.length
      )
    : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="navy" className="mb-2">
              Diagnostic Screening Controls
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Screening Management
            </h1>
            <p className="mt-1 text-sm text-[#585850]">
              Configure test window availability, passing threshold, and manage the local MCQ bank.
            </p>
          </div>
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" /> Add Question
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card shadow="none" borderWeight="thin" tone="surface" className="lg:col-span-7">
          <CardContent className="p-6">
            <h2 className="mb-4 font-display text-xl font-bold uppercase">
              Test Configuration (Mock)
            </h2>
            <form onSubmit={(e) => void handleSaveConfig(e)} className="space-y-4">
              <div>
                <label className="mb-1 block font-mono text-xs font-bold uppercase">
                  Assessment Title
                </label>
                <Input
                  value={config.title}
                  onChange={(e) => setConfig({ ...config, title: e.target.value })}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-mono text-xs font-bold uppercase">
                    Duration (Mins)
                  </label>
                  <Input
                    type="number"
                    value={config.durationMinutes}
                    onChange={(e) =>
                      setConfig({ ...config, durationMinutes: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-xs font-bold uppercase">
                    Passing Score (%)
                  </label>
                  <Input
                    type="number"
                    value={config.passingPercentage}
                    onChange={(e) =>
                      setConfig({ ...config, passingPercentage: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-xs font-bold uppercase">
                    Window Status
                  </label>
                  <Select
                    value={config.isWindowOpen ? "open" : "closed"}
                    onChange={(e) =>
                      setConfig({ ...config, isWindowOpen: e.target.value === "open" })
                    }
                  >
                    <option value="open">OPEN (Active)</option>
                    <option value="closed">CLOSED</option>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#11110F]/20 pt-3">
                <Button type="submit" variant="secondary">
                  <Save className="h-4 w-4" /> Save Configuration
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card shadow="none" borderWeight="thin" tone="surface" className="lg:col-span-5">
          <CardContent className="space-y-4 p-6">
            <h2 className="font-display text-xl font-bold uppercase">Candidate Statistics</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-[#11110F]/20 bg-[#F3EEDF] p-3.5">
                <div className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                  Question Bank
                </div>
                <div className="mt-1 font-display text-3xl font-bold">{questions.length}</div>
              </div>
              <div className="border border-[#11110F]/20 bg-[#F3EEDF] p-3.5">
                <div className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                  Avg Diagnostic Score
                </div>
                <div className="mt-1 font-display text-3xl font-bold text-[#FF5722]">
                  {avgScore}%
                </div>
              </div>
              <div className="border border-[#11110F]/20 bg-[#F3EEDF] p-3.5">
                <div className="font-mono text-[10px] font-bold uppercase text-[#585850]">
                  Scored Candidates
                </div>
                <div className="mt-1 font-display text-3xl font-bold text-[#2457FF]">
                  {scoredCandidates.length}
                </div>
              </div>
              <div className="border border-[#11110F]/20 bg-[#D8E0D2] p-3.5">
                <div className="font-mono text-[10px] font-bold uppercase text-[#2E302C]">
                  Cleared Benchmark
                </div>
                <div className="mt-1 font-display text-3xl font-bold">
                  {
                    scoredCandidates.filter(
                      (c) => (c.screeningScore ?? 0) >= config.passingPercentage
                    ).length
                  }
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-2.5">
        <h2 className="font-display text-xl font-bold uppercase">
          Question Bank ({questions.length} Items)
        </h2>
        {questions.map((q, idx) => (
          <Card key={q.id} shadow="none" borderWeight="thin" tone="surface">
            <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-start">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="dark">Q{String(idx + 1).padStart(2, "0")}</Badge>
                  <Badge variant="concrete">{q.category}</Badge>
                  <Badge variant="outline">{q.difficulty}</Badge>
                </div>
                <p className="mt-2 text-sm font-semibold">{q.prompt}</p>
                <p className="mt-1 font-mono text-xs text-[#2E302C]">
                  Answer: {String.fromCharCode(65 + q.correctOptionIndex)}.{" "}
                  {q.options[q.correctOptionIndex]}
                </p>
              </div>
              <Button
                size="sm"
                variant="danger"
                onClick={() => void handleDeleteQuestion(q.id)}
                aria-label="Delete question"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Screening Question"
        subtitle="Question Bank Editor"
      >
        <form onSubmit={(e) => void handleAddQuestion(e)} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">Category</label>
              <Select
                value={newQ.category}
                onChange={(e) =>
                  setNewQ({ ...newQ, category: e.target.value as Question["category"] })
                }
              >
                <option value="Python & Logic">Python & Logic</option>
                <option value="Math & Probability">Math & Probability</option>
                <option value="Systems & APIs">Systems & APIs</option>
                <option value="AI Engineering">AI Engineering</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Difficulty
              </label>
              <Select
                value={newQ.difficulty}
                onChange={(e) =>
                  setNewQ({ ...newQ, difficulty: e.target.value as Question["difficulty"] })
                }
              >
                <option value="Foundational">Foundational</option>
                <option value="Applied">Applied</option>
                <option value="Analytical">Analytical</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Question Prompt
            </label>
            <Textarea
              value={newQ.prompt}
              onChange={(e) => setNewQ({ ...newQ, prompt: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <Input
              placeholder="Option A"
              value={newQ.optA}
              onChange={(e) => setNewQ({ ...newQ, optA: e.target.value })}
              required
            />
            <Input
              placeholder="Option B"
              value={newQ.optB}
              onChange={(e) => setNewQ({ ...newQ, optB: e.target.value })}
              required
            />
            <Input
              placeholder="Option C"
              value={newQ.optC}
              onChange={(e) => setNewQ({ ...newQ, optC: e.target.value })}
              required
            />
            <Input
              placeholder="Option D"
              value={newQ.optD}
              onChange={(e) => setNewQ({ ...newQ, optD: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Correct Option
            </label>
            <Select
              value={newQ.correctOptionIndex}
              onChange={(e) =>
                setNewQ({ ...newQ, correctOptionIndex: Number(e.target.value) })
              }
            >
              <option value={0}>Option A</option>
              <option value={1}>Option B</option>
              <option value={2}>Option C</option>
              <option value={3}>Option D</option>
            </Select>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Explanation
            </label>
            <Input
              value={newQ.explanation}
              onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })}
              required
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#11110F]/20 pt-3">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Question
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
