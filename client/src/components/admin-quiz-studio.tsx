"use client";

import { useActionState, useState, useTransition } from "react";
import {
  addQuizQuestionAction,
  createAdminQuizAction,
  deleteAdminQuizAction,
  deleteQuizQuestionAction,
} from "@/actions/admin";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";
import type { ActionResult, AdminQuiz, Course } from "@/types";

interface AdminQuizStudioProps {
  initialQuizzes: AdminQuiz[];
  courses: Course[];
}

const initialQuizState: ActionResult<AdminQuiz> = { success: false };
const initialQState: ActionResult = { success: false };

export function AdminQuizStudio({
  initialQuizzes,
  courses,
}: AdminQuizStudioProps) {
  const { showToast } = useToast();
  const [quizzes, setQuizzes] = useState(initialQuizzes);
  const [expandedQuizId, setExpandedQuizId] = useState<number | null>(
    initialQuizzes[0]?.id ?? null
  );
  const [isPending, startTransition] = useTransition();

  const [quizState, createQuizFormAction, isCreatingQuiz] = useActionState(
    async (prev: ActionResult<AdminQuiz>, fd: FormData) => {
      const res = await createAdminQuizAction(prev, fd);
      if (res.success && res.data) {
        showToast("Quiz created! Add questions below.", "success");
        window.location.reload();
      }
      return res;
    },
    initialQuizState
  );

  const [questionState, addQuestionFormAction, isAddingQ] = useActionState(
    async (prev: ActionResult, fd: FormData) => {
      if (!expandedQuizId) return { success: false, error: "Select a quiz." };
      const res = await addQuizQuestionAction(expandedQuizId, prev, fd);
      if (res.success) {
        showToast("Question added to quiz!", "success");
        window.location.reload();
      }
      return res;
    },
    initialQState
  );

  function handleDeleteQuiz(id: number) {
    startTransition(async () => {
      const res = await deleteAdminQuizAction(id);
      if (!res.success) {
        showToast(res.error ?? "Failed to delete quiz.", "error");
        return;
      }
      setQuizzes((curr) => curr.filter((q) => q.id !== id));
      showToast("Quiz deleted.", "success");
    });
  }

  function handleDeleteQuestion(quizId: number, questionId: number) {
    startTransition(async () => {
      const res = await deleteQuizQuestionAction(questionId);
      if (!res.success) {
        showToast(res.error ?? "Failed to delete question.", "error");
        return;
      }
      setQuizzes((curr) =>
        curr.map((q) =>
          q.id === quizId
            ? {
                ...q,
                questions: Math.max(0, q.questions - 1),
                questionItems: q.questionItems.filter((item) => item.id !== questionId),
              }
            : q
        )
      );
      showToast("Question removed.", "success");
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Quiz &amp; Question Builder
        </h1>
        <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
          Create course assessments and manage multiple-choice questions stored in PostgreSQL.
        </p>
      </div>

      {/* Create Quiz Form */}
      <form
        action={createQuizFormAction}
        className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 space-y-4"
      >
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">
          Create New Quiz
        </h2>
        {!quizState.success && quizState.error && (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {quizState.error}
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            name="title"
            required
            placeholder="Quiz title…"
            className="lg:col-span-2 px-3.5 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl"
          />
          <select
            name="courseId"
            required
            className="px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <select
            name="difficulty"
            defaultValue="Beginner"
            className="px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <div className="flex gap-2">
            <input
              name="passScore"
              defaultValue="75%"
              placeholder="75%"
              aria-label="Pass score"
              className="w-20 px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl"
            />
            <button
              type="submit"
              disabled={isCreatingQuiz}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl disabled:opacity-60"
            >
              {isCreatingQuiz && <LoadingSpinner size="xs" variant="inverted" decorative />}
              <span>Create</span>
            </button>
          </div>
        </div>
      </form>

      {/* Quizzes List + Question Manager */}
      <div className="space-y-4">
        {quizzes.map((quiz) => {
          const isOpen = expandedQuizId === quiz.id;
          return (
            <div
              key={quiz.id}
              className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 overflow-hidden"
            >
              <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    {quiz.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-neutral-400">
                    {quiz.course} · {quiz.difficulty} · Pass {quiz.passScore} ·{" "}
                    {quiz.questionItems.length} questions · {quiz.attemptsCount} attempts
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedQuizId(isOpen ? null : quiz.id)
                    }
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                  >
                    {isOpen ? "Hide Questions" : "Manage Questions"}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteQuiz(quiz.id)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-gray-100 dark:border-neutral-800 p-5 space-y-4 bg-gray-50/50 dark:bg-neutral-900/30">
                  {quiz.questionItems.length === 0 ? (
                    <p className="text-xs text-gray-400">No questions yet.</p>
                  ) : (
                    <ol className="space-y-2.5">
                      {quiz.questionItems.map((q, idx) => (
                        <li
                          key={q.id}
                          className="p-3.5 rounded-xl bg-white dark:bg-neutral-950 border border-gray-100 dark:border-neutral-800 flex items-start justify-between gap-3"
                        >
                          <div className="text-xs space-y-1">
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {idx + 1}. {q.prompt}
                            </p>
                            <p className="text-gray-500 dark:text-neutral-400">
                              Answer:{" "}
                              <strong className="text-emerald-600 dark:text-emerald-400">
                                {q.options[q.correctIndex]}
                              </strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDeleteQuestion(quiz.id, q.id)}
                            className="text-xs text-rose-600 hover:underline shrink-0"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}

                  {/* Add Question Form */}
                  <form
                    action={addQuestionFormAction}
                    className="p-4 rounded-xl bg-white dark:bg-neutral-950 border border-gray-200 dark:border-neutral-800 space-y-3"
                  >
                    <p className="text-xs font-bold text-gray-900 dark:text-white">
                      Add Question to &ldquo;{quiz.title}&rdquo;
                    </p>
                    {!questionState.success && questionState.error && (
                      <p role="alert" className="text-xs text-rose-600">
                        {questionState.error}
                      </p>
                    )}
                    <input
                      name="prompt"
                      required
                      placeholder="Question prompt…"
                      className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        name="opt0"
                        required
                        placeholder="Option 1"
                        className="px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg"
                      />
                      <input
                        name="opt1"
                        required
                        placeholder="Option 2"
                        className="px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg"
                      />
                      <input
                        name="opt2"
                        placeholder="Option 3 (optional)"
                        className="px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg"
                      />
                      <input
                        name="opt3"
                        placeholder="Option 4 (optional)"
                        className="px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        name="correctIndex"
                        defaultValue="0"
                        className="px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg"
                      >
                        <option value="0">Correct: Option 1</option>
                        <option value="1">Correct: Option 2</option>
                        <option value="2">Correct: Option 3</option>
                        <option value="3">Correct: Option 4</option>
                      </select>
                      <input
                        name="explanation"
                        placeholder="Explanation shown after submission (optional)"
                        className="flex-1 px-3 py-2 text-xs border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg"
                      />
                      <button
                        type="submit"
                        disabled={isAddingQ}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg disabled:opacity-60"
                      >
                        {isAddingQ && <LoadingSpinner size="xs" variant="inverted" decorative />}
                        <span>Add Question</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
