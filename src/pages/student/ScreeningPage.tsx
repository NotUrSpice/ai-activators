import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import { ScreeningStatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useApp } from "@/context/AppContext";
import { screeningService } from "@/services/screeningService";
import type { Question, ScreeningAttempt, ScreeningConfig } from "@/types";
import { cn } from "@/utils/cn";
import { formatTimer } from "@/utils/format";

type PhaseView = "instructions" | "active" | "result";

export function ScreeningPage() {
  const { student, updateStudent, notify } = useApp();
  const [config, setConfig] = useState<ScreeningConfig | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [phase, setPhase] = useState<PhaseView>("instructions");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attempt, setAttempt] = useState<ScreeningAttempt | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function init() {
      const [cfg, qs] = await Promise.all([
        screeningService.getConfig(),
        screeningService.getQuestions(),
      ]);
      if (!active) return;
      setConfig(cfg);
      setQuestions(qs);

      const saved = screeningService.getSavedAttempt();
      if (saved) {
        setAttempt(saved);
        if (saved.submittedAt) {
          setPhase("result");
        } else {
          setPhase("active");
        }
      }
      setLoading(false);
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (phase !== "active" || !attempt || attempt.submittedAt) return;
    const interval = window.setInterval(() => {
      setAttempt((prev) => {
        if (!prev || prev.submittedAt) return prev;
        const nextRemaining = Math.max(0, prev.timeRemainingSeconds - 1);
        const updated = { ...prev, timeRemainingSeconds: nextRemaining };
        screeningService.saveAttemptProgress(updated);
        if (nextRemaining === 0) {
          void finalizeSubmission(updated);
        }
        return updated;
      });
    }, 1000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const startTest = () => {
    if (!config) return;
    const freshAttempt: ScreeningAttempt = {
      startedAt: new Date().toISOString(),
      answers: {},
      markedForReview: [],
      timeRemainingSeconds: config.durationMinutes * 60,
      totalQuestions: questions.length,
    };
    screeningService.saveAttemptProgress(freshAttempt);
    setAttempt(freshAttempt);
    setCurrentIndex(0);
    setPhase("active");
    void updateStudent({ screeningStatus: "in_progress" });
    notify({
      title: "Screening Assessment Started",
      description: `Timer set for ${config.durationMinutes} minutes. Simulated local mode.`,
      variant: "info",
    });
  };

  const selectAnswer = (questionId: string, optionIndex: number) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        answers: { ...prev.answers, [questionId]: optionIndex },
      };
      screeningService.saveAttemptProgress(updated);
      return updated;
    });
  };

  const toggleMarkReview = (questionId: string) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const exists = prev.markedForReview.includes(questionId);
      const markedForReview = exists
        ? prev.markedForReview.filter((id) => id !== questionId)
        : [...prev.markedForReview, questionId];
      const updated = { ...prev, markedForReview };
      screeningService.saveAttemptProgress(updated);
      return updated;
    });
  };

  const finalizeSubmission = async (targetAttempt?: ScreeningAttempt) => {
    const payload = targetAttempt ?? attempt;
    if (!payload) return;
    setConfirmOpen(false);
    const finalized = await screeningService.submitAttempt(payload);
    setAttempt(finalized);
    setPhase("result");
    await updateStudent({ screeningStatus: "evaluated" });
    notify({
      title: "Screening Assessment Submitted",
      description: `Simulated diagnostic score: ${finalized.score}%`,
      variant: finalized.passed ? "success" : "warning",
    });
  };

  const resetDemo = () => {
    screeningService.resetAttempt();
    setAttempt(null);
    setCurrentIndex(0);
    setPhase("instructions");
    void updateStudent({ screeningStatus: "eligible" });
    notify({
      title: "Screening Demo Reset",
      description: "You can run through the screening experience again.",
      variant: "info",
    });
  };

  if (loading || !config) {
    return <div className="h-64 animate-pulse border border-[#F3EEDF]/20 bg-[#202321]" />;
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = attempt ? Object.keys(attempt.answers).length : 0;
  const markedCount = attempt ? attempt.markedForReview.length : 0;

  // Dark technical aesthetic container wrapping all screening states
  return (
    <div className="bg-grid-technical -m-4 min-h-[calc(100vh-64px)] p-4 text-[#F3EEDF] sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      {phase === "instructions" && (
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="border-2 border-[#F3EEDF]/35 bg-[#202321] p-6 shadow-[5px_5px_0px_#FF5722]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant="orange">
                <Terminal className="h-3 w-3" /> Screening Console · Simulation
              </Badge>
              <ScreeningStatusBadge status={student.screeningStatus} />
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[#F3EEDF]">
              {config.title}
            </h1>
            <p className="mt-1.5 font-mono text-xs text-[#B8C9D9]">{config.windowLabel}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="border border-[#B8C9D9]/30 bg-[#303D5B] p-4">
              <div className="font-mono text-[10px] font-bold uppercase text-[#B8C9D9]">
                Eligibility Status
              </div>
              <div className="mt-1 font-display text-lg font-bold uppercase text-[#A9C6B0]">
                Eligible · {student.department}
              </div>
            </div>
            <div className="border border-[#F3EEDF]/25 bg-[#202321] p-4">
              <div className="font-mono text-[10px] font-bold uppercase text-[#B8C9D9]">
                Duration & Questions
              </div>
              <div className="mt-1 font-display text-lg font-bold uppercase text-[#F3EEDF]">
                {config.durationMinutes} Mins · {questions.length} MCQs
              </div>
            </div>
            <div className="border border-[#F3EEDF]/25 bg-[#343B36] p-4">
              <div className="font-mono text-[10px] font-bold uppercase text-[#B8C9D9]">
                Shortlist Benchmark
              </div>
              <div className="mt-1 font-display text-lg font-bold uppercase text-[#E6C96C]">
                {config.passingPercentage}% Diagnostic Score
              </div>
            </div>
          </div>

          <div className="border border-[#F3EEDF]/30 bg-[#202321] p-6">
            <h2 className="font-display text-xl font-bold uppercase text-[#F3EEDF]">
              Candidate Instructions & Assessment Rules
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#F3EEDF]/85">
              {config.instructions.map((rule, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center border border-[#B8C9D9]/50 bg-[#303D5B] font-mono text-[10px] font-bold text-[#F3EEDF]">
                    0{i + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>

            {!config.isWindowOpen ? (
              <div className="mt-6 flex items-center gap-3 border border-[#F0B7A4] bg-[#F0B7A4]/15 p-4 text-sm font-semibold text-[#F0B7A4]">
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <span>
                  The screening test window is currently closed by the Coordinator. Toggle it open
                  in the Coordinator Dashboard to test.
                </span>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F3EEDF]/20 pt-5">
                <div className="font-mono text-xs text-[#B8C9D9]">
                  Local diagnostic simulation — no server proctoring active.
                </div>
                <Button size="lg" variant="primary" onClick={startTest}>
                  <Play className="h-4 w-4" />
                  Start Diagnostic Test
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === "result" && attempt && (
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="border-2 border-[#F3EEDF]/35 bg-[#202321] p-6 shadow-[5px_5px_0px_#2457FF] sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#F3EEDF]/20 pb-6 sm:flex-row sm:items-center">
              <div>
                <Badge variant={attempt.passed ? "techgreen" : "ochre"} className="mb-2">
                  {attempt.passed
                    ? "Simulated Benchmark Cleared"
                    : "Below Benchmark · Review Feedback"}
                </Badge>
                <h1 className="font-display text-3xl font-bold uppercase text-[#F3EEDF]">
                  Screening Result (Mock Evaluation)
                </h1>
                <p className="mt-1 text-sm text-[#B8C9D9]">
                  Candidate: <strong className="text-[#F3EEDF]">{student.fullName}</strong> ·{" "}
                  {student.department}
                </p>
              </div>

              <div className="border border-[#FF5722] bg-[#090A09] px-6 py-4 text-center">
                <div className="font-mono text-[10px] font-bold uppercase text-[#B8C9D9]">
                  Mock Score
                </div>
                <div className="font-display text-4xl font-bold text-[#FF5722]">
                  {attempt.score ?? 0}%
                </div>
                <div className="font-mono text-xs font-bold text-[#F3EEDF]">
                  {
                    questions.filter((q) => attempt.answers[q.id] === q.correctOptionIndex).length
                  }{" "}
                  / {questions.length} Correct
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#B8C9D9]">
                In production, final cohort selection combines screening diagnostics with
                application motivation and branch balance.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={resetDemo}
                className="border-[#F3EEDF]/45 bg-[#343B36] text-[#F3EEDF] shadow-none hover:bg-[#202321]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retake Screening Demo
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold uppercase text-[#F3EEDF]">
              Answer Key & Engineering Explanations
            </h2>
            {questions.map((q, idx) => {
              const chosen = attempt.answers[q.id];
              const isCorrect = chosen === q.correctOptionIndex;
              return (
                <div key={q.id} className="border border-[#F3EEDF]/25 bg-[#202321] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="navy">Q{String(idx + 1).padStart(2, "0")}</Badge>
                      <Badge variant="graphite">{q.category}</Badge>
                    </div>
                    <Badge variant={isCorrect ? "techgreen" : "clay"}>
                      {chosen === undefined ? "Unanswered" : isCorrect ? "Correct" : "Incorrect"}
                    </Badge>
                  </div>

                  <p className="mt-3 font-semibold text-[#F3EEDF]">{q.prompt}</p>
                  {q.codeSnippet && (
                    <pre className="mt-3 overflow-x-auto border border-[#B8C9D9]/30 bg-[#090A09] p-3 font-mono text-xs text-[#A9C6B0]">
                      {q.codeSnippet}
                    </pre>
                  )}

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isRight = optIdx === q.correctOptionIndex;
                      const wasPicked = chosen === optIdx;
                      return (
                        <div
                          key={optIdx}
                          className={cn(
                            "border p-2.5 text-xs font-medium",
                            isRight
                              ? "border-[#A9C6B0] bg-[#A9C6B0]/20 text-[#A9C6B0]"
                              : wasPicked
                              ? "border-[#F0B7A4] bg-[#F0B7A4]/15 text-[#F0B7A4]"
                              : "border-[#F3EEDF]/15 bg-[#090A09]/60 text-[#F3EEDF]/75"
                          )}
                        >
                          <span className="mr-2 font-mono font-bold">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          {opt}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 border-t border-[#F3EEDF]/15 pt-2.5 text-xs text-[#B8C9D9]">
                    <strong className="text-[#F3EEDF]">Why:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {phase === "active" && attempt && currentQuestion && (
        <div className="mx-auto max-w-7xl space-y-5">
          {/* Top Technical Telemetry Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#F3EEDF]/30 bg-[#202321] p-4">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase text-[#B8C9D9]">
                {config.title}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="font-display text-lg font-bold text-[#F3EEDF]">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <Badge variant="navy">{currentQuestion.category}</Badge>
                <Badge variant="graphite">{currentQuestion.difficulty}</Badge>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex items-center gap-2 border px-4 py-2 font-mono text-base font-extrabold",
                  attempt.timeRemainingSeconds < 120
                    ? "border-[#F0B7A4] bg-[#C93B2B] text-[#FAF7EE]"
                    : "border-[#FF5722] bg-[#090A09] text-[#FF5722]"
                )}
              >
                <Clock className="h-4 w-4" />
                <span>{formatTimer(attempt.timeRemainingSeconds)}</span>
              </div>

              <Button variant="primary" onClick={() => setConfirmOpen(true)}>
                Submit Test
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Active Question Panel */}
            <div className="border border-[#F3EEDF]/30 bg-[#202321] p-6 lg:col-span-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="w-full max-w-xs">
                  <div className="mb-1 flex justify-between font-mono text-[10px] font-bold uppercase text-[#B8C9D9]">
                    <span>Progress</span>
                    <span>
                      {answeredCount}/{questions.length} Answered
                    </span>
                  </div>
                  <div className="h-2.5 w-full border border-[#F3EEDF]/30 bg-[#090A09]">
                    <div
                      className="h-full bg-[#A9C6B0] transition-all duration-300"
                      style={{
                        width: `${Math.round((answeredCount / questions.length) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={
                    attempt.markedForReview.includes(currentQuestion.id) ? "secondary" : "outline"
                  }
                  onClick={() => toggleMarkReview(currentQuestion.id)}
                  className={
                    !attempt.markedForReview.includes(currentQuestion.id)
                      ? "border-[#F3EEDF]/40 bg-[#343B36] text-[#F3EEDF] shadow-none hover:bg-[#303D5B]"
                      : ""
                  }
                >
                  <Flag className="h-3.5 w-3.5" />
                  {attempt.markedForReview.includes(currentQuestion.id)
                    ? "Marked for Review"
                    : "Mark for Review"}
                </Button>
              </div>

              <h2 className="font-display text-xl font-bold leading-snug text-[#F3EEDF]">
                {currentQuestion.prompt}
              </h2>

              {currentQuestion.codeSnippet && (
                <pre className="mt-4 overflow-x-auto border border-[#B8C9D9]/30 bg-[#090A09] p-4 font-mono text-xs leading-relaxed text-[#A9C6B0]">
                  {currentQuestion.codeSnippet}
                </pre>
              )}

              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = attempt.answers[currentQuestion.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => selectAnswer(currentQuestion.id, idx)}
                      className={cn(
                        "flex w-full items-start gap-3 border p-4 text-left text-sm font-medium transition-colors",
                        chosen
                          ? "border-[#FF5722] bg-[#FF5722] text-[#11110F]"
                          : "border-[#F3EEDF]/25 bg-[#090A09]/70 text-[#F3EEDF] hover:border-[#B8C9D9] hover:bg-[#303D5B]/50"
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-6 w-6 shrink-0 place-items-center border font-mono text-xs font-bold",
                          chosen
                            ? "border-[#11110F] bg-[#11110F] text-[#F3EEDF]"
                            : "border-[#F3EEDF]/35 bg-[#202321] text-[#B8C9D9]"
                        )}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-[#F3EEDF]/20 pt-5">
                <Button
                  variant="outline"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="border-[#F3EEDF]/40 bg-[#343B36] text-[#F3EEDF] shadow-none hover:bg-[#202321]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Button>

                {currentIndex < questions.length - 1 ? (
                  <Button
                    variant="secondary"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  >
                    Next Question
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button variant="primary" onClick={() => setConfirmOpen(true)}>
                    Review & Submit
                    <CheckCircle2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Question Palette */}
            <div className="border border-[#F3EEDF]/30 bg-[#202321] p-5 lg:col-span-4">
              <h3 className="font-display text-lg font-bold uppercase text-[#F3EEDF]">
                Question Palette
              </h3>
              <p className="mt-1 text-xs text-[#B8C9D9]">
                Jump directly to any question. Blue marks flagged review items.
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = attempt.answers[q.id] !== undefined;
                  const isFlagged = attempt.markedForReview.includes(q.id);
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={cn(
                        "flex h-11 items-center justify-center border font-mono text-xs font-bold transition-colors",
                        isCurrent && "ring-2 ring-[#FF5722] ring-offset-2 ring-offset-[#202321]",
                        isFlagged
                          ? "border-[#2457FF] bg-[#2457FF] text-[#F3EEDF]"
                          : isAnswered
                          ? "border-[#A9C6B0] bg-[#A9C6B0]/25 text-[#A9C6B0]"
                          : "border-[#F3EEDF]/25 bg-[#090A09] text-[#F3EEDF]/80 hover:border-[#B8C9D9]"
                      )}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-2 border-t border-[#F3EEDF]/20 pt-4 font-mono text-[11px] font-bold text-[#F3EEDF]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3.5 w-3.5 border border-[#A9C6B0] bg-[#A9C6B0]/25" />{" "}
                    Answered
                  </span>
                  <span>{answeredCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3.5 w-3.5 border border-[#2457FF] bg-[#2457FF]" /> Marked for
                    Review
                  </span>
                  <span>{markedCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3.5 w-3.5 border border-[#F3EEDF]/30 bg-[#090A09]" />{" "}
                    Unanswered
                  </span>
                  <span>{questions.length - answeredCount}</span>
                </div>
              </div>
            </div>
          </div>

          <Dialog
            open={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            title="Confirm Screening Submission"
            subtitle="Frontend Diagnostic Simulation"
            maxWidthClass="max-w-lg"
          >
            <div className="space-y-4 text-[#11110F]">
              <div className="flex items-start gap-3 border border-[#11110F]/35 bg-[#E6C96C]/45 p-3.5 text-sm">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#11110F]" />
                <div>
                  You have answered <strong>{answeredCount}</strong> of{" "}
                  <strong>{questions.length}</strong> questions ({markedCount} marked for review).
                  {answeredCount < questions.length &&
                    " Unanswered questions will be scored as 0."}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setConfirmOpen(false)}>
                  Continue Test
                </Button>
                <Button variant="primary" onClick={() => void finalizeSubmission()}>
                  Confirm & View Mock Result
                </Button>
              </div>
            </div>
          </Dialog>
        </div>
      )}
    </div>
  );
}
