"use client";

import Link from "next/link";
import { useState } from "react";
import type { Quiz } from "@/types";

interface QuestionItem {
  prompt: string;
  options: string[];
  correctIndex: number;
}

function getQuestionsForQuiz(quiz: Quiz): QuestionItem[] {
  const topic = `${quiz.title} ${quiz.course}`.toLowerCase();

  if (topic.includes("ux") || topic.includes("figma") || topic.includes("design")) {
    return [
      {
        prompt: "Which heuristic primarily prevents users from making costly mistakes?",
        options: [
          "Error prevention & clear confirmations",
          "Increasing decorative animations",
          "Hiding secondary navigation labels",
          "Removing keyboard focus outlines",
        ],
        correctIndex: 0,
      },
      {
        prompt: "What does Auto Layout in Figma help achieve?",
        options: [
          "Static pixel-locked frames only",
          "Responsive spacing, padding, and resizing behavior",
          "Database schema generation",
          "Automatic audio transcription",
        ],
        correctIndex: 1,
      },
      {
        prompt: "Why are design tokens useful in a component library?",
        options: [
          "They replace HTML semantics",
          "They centralize colors, spacing, and typography across themes",
          "They bypass accessibility contrast checks",
          "They disable dark mode rendering",
        ],
        correctIndex: 1,
      },
    ];
  }

  if (topic.includes("postgres") || topic.includes("sql") || topic.includes("database")) {
    return [
      {
        prompt: "Which command shows the actual execution plan and timings of a PostgreSQL query?",
        options: ["SHOW TABLES", "EXPLAIN ANALYZE", "DESCRIBE QUERY", "CHECK INDEX"],
        correctIndex: 1,
      },
      {
        prompt: "What is a GIN index in PostgreSQL commonly optimized for?",
        options: [
          "Array, JSONB, and full-text search lookups",
          "Storing binary video streams",
          "Replacing primary keys",
          "Disabling foreign key constraints",
        ],
        correctIndex: 0,
      },
      {
        prompt: "Why use connection pooling (e.g. Neon Pooler) in serverless apps?",
        options: [
          "To eliminate SQL injection without parameterized queries",
          "To reuse connections and avoid exhausting max PostgreSQL connections",
          "To store CSS files in PostgreSQL",
          "To disable transactions",
        ],
        correctIndex: 1,
      },
    ];
  }

  return [
    {
      prompt: "In Next.js App Router, where do React Server Components execute?",
      options: [
        "Only inside the user's browser",
        "On the server, sending rendered output without shipping component JS",
        "Inside CSS stylesheets",
        "Only inside Web Workers",
      ],
      correctIndex: 1,
    },
    {
      prompt: "Why should session JWTs be stored in HttpOnly cookies rather than localStorage?",
      options: [
        "HttpOnly cookies are unreadable by client-side JS, reducing XSS token theft risk",
        "localStorage cannot store strings",
        "HttpOnly cookies bypass HTTPS",
        "Cookies automatically validate SQL schemas",
      ],
      correctIndex: 0,
    },
    {
      prompt: "What is the main benefit of Zod schema validation on Express API routes?",
      options: [
        "It replaces PostgreSQL completely",
        "It enforces runtime type-safe input validation and strips unexpected fields",
        "It compiles TypeScript into Python",
        "It disables CORS checks",
      ],
      correctIndex: 1,
    },
  ];
}

export function QuizBoard({ quizzes }: { quizzes: Quiz[] }) {
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [localScores, setLocalScores] = useState<Record<number, string>>({});

  const completedCount = quizzes.filter(
    (q) => q.status === "Completed" || localScores[q.id]
  ).length;
  const availableCount = quizzes.length - completedCount;

  const questions = activeQuiz ? getQuestionsForQuiz(activeQuiz) : [];
  const correctCount = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const scorePercent =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const passThreshold = activeQuiz
    ? parseInt(activeQuiz.passScore.replace("%", ""), 10) || 70
    : 70;
  const passed = scorePercent >= passThreshold;

  function openQuiz(quiz: Quiz) {
    setActiveQuiz(quiz);
    setAnswers({});
    setSubmitted(false);
  }

  function submitQuiz() {
    if (!activeQuiz) return;
    setSubmitted(true);
    setLocalScores((prev) => ({
      ...prev,
      [activeQuiz.id]: `${scorePercent}%`,
    }));
  }

  return (
    <section className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            Skill Quizzes & Assessments
          </h1>
          <p className="text-sm text-gray-500 dark:text-neutral-400 mt-0.5">
            Validate your mastery at the end of each module to unlock certificates.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {completedCount} Completed
          </span>
          <span className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 dark:bg-neutral-800 dark:text-neutral-300">
            {availableCount} Available
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {quizzes.map((quiz) => {
          const effectiveScore = localScores[quiz.id] ?? quiz.bestScore;
          const isCompleted = quiz.status === "Completed" || Boolean(localScores[quiz.id]);

          return (
            <article
              key={quiz.id}
              className="bg-white dark:bg-black rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 flex flex-col hover:shadow-md transition-shadow"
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
                <span className="text-xs text-gray-400 dark:text-neutral-500 flex items-center gap-1">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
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
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                      Score: {effectiveScore || "Passed"}
                    </span>
                    <button
                      type="button"
                      onClick={() => openQuiz(quiz)}
                      className="text-xs font-medium py-2 px-3 rounded-xl border border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-900 text-gray-700 dark:text-neutral-200 transition-colors"
                    >
                      Retake Quiz
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openQuiz(quiz)}
                    className="w-full text-center text-xs font-semibold py-2.5 px-3 rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900 hover:bg-gray-700 dark:hover:bg-neutral-200 transition-colors min-h-10"
                  >
                    Start Assessment
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Assessment Modal */}
      {activeQuiz && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setActiveQuiz(null)}
            aria-hidden="true"
          />

          <div className="relative bg-white dark:bg-neutral-950 border border-gray-100 dark:border-neutral-800 rounded-2xl shadow-xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 z-10">
            <div className="flex items-start justify-between gap-4 mb-4">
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
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                aria-label="Close assessment"
                className="text-gray-400 hover:text-gray-700 dark:hover:text-white px-2 py-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-5">
              {questions.map((q, qIndex) => (
                <fieldset
                  key={qIndex}
                  className="p-4 rounded-xl bg-gray-50 dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800"
                >
                  <legend className="text-xs font-semibold text-gray-900 dark:text-white mb-2.5">
                    {qIndex + 1}. {q.prompt}
                  </legend>
                  <div className="space-y-2">
                    {q.options.map((opt, oIndex) => {
                      const selected = answers[qIndex] === oIndex;
                      const isCorrect = oIndex === q.correctIndex;
                      let optionStyle =
                        "border-gray-200 dark:border-neutral-700 bg-white dark:bg-black text-gray-700 dark:text-neutral-200";
                      if (submitted) {
                        if (isCorrect) {
                          optionStyle =
                            "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200";
                        } else if (selected) {
                          optionStyle =
                            "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200";
                        }
                      } else if (selected) {
                        optionStyle =
                          "border-gray-900 dark:border-white bg-gray-100 dark:bg-neutral-800 text-gray-900 dark:text-white";
                      }

                      return (
                        <label
                          key={oIndex}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${optionStyle}`}
                        >
                          <input
                            type="radio"
                            name={`q-${qIndex}`}
                            checked={selected}
                            disabled={submitted}
                            onChange={() =>
                              setAnswers((prev) => ({ ...prev, [qIndex]: oIndex }))
                            }
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            {submitted && (
              <div
                className={`mt-5 p-4 rounded-xl border text-xs font-medium ${
                  passed
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                    : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200"
                }`}
              >
                You scored <strong>{scorePercent}%</strong> ({correctCount}/{questions.length} correct).{" "}
                {passed ? "Assessment passed!" : `Minimum passing score is ${activeQuiz.passScore}. Try again!`}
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
              {submitted ? (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                  }}
                  className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-neutral-200"
                >
                  Retake
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submitQuiz}
                  disabled={Object.keys(answers).length < questions.length}
                  className="px-5 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-neutral-200 disabled:opacity-50"
                >
                  Submit Answers
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
