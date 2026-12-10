"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import {
  getQuizDetailAction,
  submitQuizAttemptAction,
} from "@/actions/portal";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";
import type { Quiz, QuizAttemptResult, QuizDetail } from "@/types";

function parseMinutes(duration: string): number {
  const match = duration.match(/(\d+)/);
  return match ? Math.max(1, Number(match[1])) : 15;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function QuizBoard({
  quizzes,
  isAuthenticated,
}: {
  quizzes: Quiz[];
  isAuthenticated: boolean;
}) {
  const { showToast } = useToast();
  const [activeQuiz, setActiveQuiz] = useState<QuizDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [localScores, setLocalScores] = useState<
    Record<number, { score: string; passed: boolean }>
  >({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [loadingQuizId, setLoadingQuizId] = useState<number | null>(null);
  const [isSubmitting, startSubmit] = useTransition();

  useEffect(() => {
    if (!activeQuiz || result) return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, result, secondsLeft]);

  const completedCount = quizzes.filter(
    (q) => q.status === "Completed" || localScores[q.id]?.passed
  ).length;
  const availableCount = quizzes.length - completedCount;

  async function openQuiz(quiz: Quiz) {
    setLoadingQuizId(quiz.id);
    const res = await getQuizDetailAction(quiz.id);
    setLoadingQuizId(null);

    if (!res.success || !res.data) {
      showToast(res.error ?? "Could not load assessment questions.", "error");
      return;
    }

    setActiveQuiz(res.data);
    setAnswers({});
    setResult(null);
    setSecondsLeft(parseMinutes(res.data.duration) * 60);
  }

  function handleSubmit() {
    if (!activeQuiz) return;
    if (!isAuthenticated) {
      showToast("Please sign in to submit and save your quiz score.", "info");
      return;
    }

    startSubmit(async () => {
      const res = await submitQuizAttemptAction(activeQuiz.id, answers);
      if (!res.success || !res.data) {
        showToast(res.error ?? "Failed to grade quiz.", "error");
        return;
      }

      setResult(res.data);
      setLocalScores((prev) => ({
        ...prev,
        [activeQuiz.id]: {
          score: `${res.data!.scorePercent}%`,
          passed: res.data!.passed,
        },
      }));

      if (res.data.certificateIssued) {
        showToast("Quiz passed & certificate unlocked!", "success");
      } else if (res.data.passed) {
        showToast(`Passed with ${res.data.scorePercent}%!`, "success");
      } else {
        showToast(`Scored ${res.data.scorePercent}%. Try again!`, "info");
      }
    });
  }

  const resultMap = new Map(
    result?.results.map((r) => [r.questionId, r]) ?? []
  );

  return (
    <section className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Skill Quizzes &amp; Assessments
          </h1>
          <p className="text-sm text-gray-500 dark:text-neutral-400 mt-0.5">
            Complete timed assessments graded on the server to unlock verified certificates.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {completedCount} Passed
          </span>
          <span className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 dark:bg-neutral-800 dark:text-neutral-300">
            {availableCount} Available
          </span>
        </div>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-8 text-center text-sm text-gray-400">
          No quizzes available right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quizzes.map((quiz) => {
            const local = localScores[quiz.id];
            const effectiveScore = local?.score ?? quiz.bestScore;
            const isCompleted = quiz.status === "Completed" || Boolean(local?.passed);
            const isLoading = loadingQuizId === quiz.id;

            return (
              <article
                key={quiz.id}
                className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 flex flex-col hover:border-indigo-200 dark:hover:border-neutral-700 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      quiz.difficulty === "Beginner"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : quiz.difficulty === "Intermediate"
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                        : "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
                    }`}
                  >
                    {quiz.difficulty}
                  </span>
                  <span className="text-xs font-mono text-gray-400 dark:text-neutral-500">
                    {quiz.duration}
                  </span>
                </div>

                <h2 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2 mb-1">
                  {quiz.title}
                </h2>
                <Link
                  href={quiz.courseId ? `/courses/${quiz.courseId}` : "/courses"}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline line-clamp-1 mb-4"
                >
                  Course: {quiz.course}
                </Link>

                <div className="grid grid-cols-2 gap-2 text-xs border-t border-gray-50 dark:border-neutral-900 pt-3 mb-4 text-gray-600 dark:text-neutral-400">
                  <div>
                    <span className="text-gray-400 dark:text-neutral-500 block text-[10px]">
                      Questions
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {quiz.questions} Questions
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 dark:text-neutral-500 block text-[10px]">
                      Passing Score
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {quiz.passScore}
                    </span>
                  </div>
                </div>

                <div className="mt-auto pt-1">
                  {isCompleted ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        ✓ Best: {effectiveScore || "Passed"}
                      </span>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => openQuiz(quiz)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium py-2 px-3 rounded-xl border border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-900 text-gray-700 dark:text-neutral-200 transition-colors"
                      >
                        {isLoading && <LoadingSpinner size="xs" variant="surface" decorative />}
                        <span>Retake Quiz</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => openQuiz(quiz)}
                      className="w-full inline-flex items-center justify-center gap-2 text-xs font-semibold py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white transition-colors min-h-10 disabled:opacity-60"
                    >
                      {isLoading && <LoadingSpinner size="xs" variant="inverted" decorative />}
                      <span>{isLoading ? "Loading…" : "Start Assessment"}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Interactive Assessment Modal */}
      {activeQuiz && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setActiveQuiz(null)}
            aria-hidden="true"
          />

          <div className="relative bg-white dark:bg-neutral-950 border border-gray-100 dark:border-neutral-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 z-10">
            <div className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-gray-100 dark:border-neutral-800">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {activeQuiz.difficulty} · Pass {activeQuiz.passScore}
                </p>
                <h2
                  id="quiz-modal-title"
                  className="text-base font-bold text-gray-900 dark:text-white mt-0.5"
                >
                  {activeQuiz.title}
                </h2>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {!result && (
                  <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-neutral-200">
                    ⏱ {formatTimer(secondsLeft)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setActiveQuiz(null)}
                  aria-label="Close assessment"
                  className="text-gray-400 hover:text-gray-700 dark:hover:text-white px-2 py-1 rounded-lg"
                >
                  ✕
                </button>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">
                <span>Sign in to save your graded attempt and unlock certificates.</span>
                <Link href="/auth" className="font-semibold underline shrink-0">
                  Sign In
                </Link>
              </div>
            )}

            {activeQuiz.questionItems.length === 0 ? (
              <p className="text-xs text-gray-500 py-8 text-center">
                No questions have been added to this quiz yet.
              </p>
            ) : (
              <div className="space-y-4">
                {activeQuiz.questionItems.map((q, qIndex) => {
                  const qRes = resultMap.get(q.id);
                  return (
                    <fieldset
                      key={q.id}
                      className="p-4 rounded-xl bg-gray-50 dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800"
                    >
                      <legend className="text-xs font-semibold text-gray-900 dark:text-white mb-2.5">
                        {qIndex + 1}. {q.prompt}
                      </legend>
                      <div className="space-y-2">
                        {q.options.map((opt, oIndex) => {
                          const selected = answers[String(q.id)] === oIndex;
                          let optionStyle =
                            "border-gray-200 dark:border-neutral-700 bg-white dark:bg-black text-gray-700 dark:text-neutral-200";
                          if (qRes) {
                            if (oIndex === qRes.correctIndex) {
                              optionStyle =
                                "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200";
                            } else if (selected) {
                              optionStyle =
                                "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200";
                            }
                          } else if (selected) {
                            optionStyle =
                              "border-indigo-600 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40 text-gray-900 dark:text-white";
                          }

                          return (
                            <label
                              key={oIndex}
                              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${optionStyle}`}
                            >
                              <input
                                type="radio"
                                name={`q-${q.id}`}
                                checked={selected}
                                disabled={Boolean(result)}
                                onChange={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [String(q.id)]: oIndex,
                                  }))
                                }
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                      {qRes?.explanation && (
                        <p className="mt-2.5 text-[11px] text-gray-600 dark:text-neutral-400 bg-white dark:bg-black px-3 py-2 rounded-lg border border-gray-100 dark:border-neutral-800">
                          <strong>Explanation:</strong> {qRes.explanation}
                        </p>
                      )}
                    </fieldset>
                  );
                })}
              </div>
            )}

            {result && (
              <div
                className={`mt-5 p-4 rounded-xl border text-xs font-medium space-y-2 ${
                  result.passed
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                    : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200"
                }`}
              >
                <p>
                  You scored <strong>{result.scorePercent}%</strong> (
                  {result.correctCount}/{result.totalCount} correct).{" "}
                  {result.passed
                    ? "Assessment passed!"
                    : `Minimum passing score is ${result.passScore}. Review the explanations and try again!`}
                </p>
                {result.certificateIssued && (
                  <Link
                    href={`/certificates/${encodeURIComponent(
                      result.certificateIssued.certCode
                    )}`}
                    className="inline-block font-semibold underline"
                  >
                    View Issued Certificate ({result.certificateIssued.certCode}) →
                  </Link>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                className="px-4 py-2 text-xs font-medium text-gray-600 dark:text-neutral-300 border border-gray-200 dark:border-neutral-700 rounded-xl hover:bg-gray-50 dark:hover:bg-neutral-900"
              >
                Close
              </button>
              {result ? (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setResult(null);
                    setSecondsLeft(parseMinutes(activeQuiz.duration) * 60);
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700"
                >
                  Retake
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={
                    isSubmitting ||
                    !isAuthenticated ||
                    activeQuiz.questionItems.length === 0 ||
                    Object.keys(answers).length < activeQuiz.questionItems.length
                  }
                  className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl disabled:opacity-50"
                >
                  {isSubmitting && (
                    <LoadingSpinner size="xs" variant="inverted" decorative />
                  )}
                  <span>{isSubmitting ? "Grading…" : "Submit Answers"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
