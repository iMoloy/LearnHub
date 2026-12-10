"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { VideoPlayer } from "@/components/video-player";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";
import { toggleLectureCompleteAction } from "@/actions/portal";
import type { CourseWithLectures } from "@/types";

interface CourseClassroomProps {
  course: CourseWithLectures;
  initialLectureId?: number;
  isAuthenticated: boolean;
}

export function CourseClassroom({
  course,
  initialLectureId,
  isAuthenticated,
}: CourseClassroomProps) {
  const { showToast } = useToast();
  const [completedIds, setCompletedIds] = useState<number[]>(
    course.completedLectureIds ?? []
  );
  const [issuedCertCode, setIssuedCertCode] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const lectures = course.lectures;
  const defaultLectureId = useMemo(() => {
    if (
      initialLectureId &&
      lectures.some((l) => l.id === initialLectureId)
    ) {
      return initialLectureId;
    }
    const firstIncomplete = lectures.find((l) => !completedIds.includes(l.id));
    return firstIncomplete?.id ?? lectures[0]?.id ?? 0;
  }, [initialLectureId, lectures, completedIds]);

  const [activeId, setActiveId] = useState<number>(defaultLectureId);

  const activeIndex = lectures.findIndex((l) => l.id === activeId);
  const activeLecture = lectures[activeIndex] ?? lectures[0];

  const isCompleted = activeLecture
    ? completedIds.includes(activeLecture.id)
    : false;
  const percent =
    lectures.length > 0
      ? Math.round((completedIds.length / lectures.length) * 100)
      : 0;

  function handleToggleComplete() {
    if (!activeLecture) return;
    if (!isAuthenticated) {
      showToast("Sign in to track lecture completion.", "info");
      return;
    }

    startTransition(async () => {
      const res = await toggleLectureCompleteAction(
        activeLecture.id,
        course.id,
        !isCompleted
      );
      if (!res.success || !res.data) {
        showToast(res.error ?? "Could not update progress.", "error");
        return;
      }

      setCompletedIds(res.data.completedLectureIds);
      if (res.data.certificateIssued) {
        setIssuedCertCode(res.data.certificateIssued.certCode);
        showToast("Course completed! Certificate issued.", "success");
      } else {
        showToast(
          res.data.completed
            ? "Lecture marked as complete!"
            : "Lecture marked as incomplete.",
          "success"
        );
      }
    });
  }

  if (!activeLecture) {
    return (
      <div className="max-w-4xl mx-auto bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-8 text-center">
        <p className="text-sm text-gray-500 dark:text-neutral-400">
          This course has no lectures yet.
        </p>
        <Link
          href={`/courses/${course.id}`}
          className="inline-block mt-4 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          ← Back to Course Overview
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Top breadcrumb & progress summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-neutral-400 min-w-0">
          <Link
            href={`/courses/${course.id}`}
            className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium shrink-0"
          >
            ← Course Overview
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-gray-900 dark:text-white">
            {course.title}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-medium text-gray-600 dark:text-neutral-300">
            {completedIds.length}/{lectures.length} completed ({percent}%)
          </span>
          <div className="w-28 h-2 rounded-full bg-gray-200 dark:bg-neutral-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                percent === 100
                  ? "bg-emerald-500"
                  : "bg-indigo-600 dark:bg-indigo-400"
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {issuedCertCode && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-200">
            Congratulations! You completed 100% of this course and earned your verified certificate.
          </p>
          <Link
            href={`/certificates/${encodeURIComponent(issuedCertCode)}`}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 text-center"
          >
            View Certificate →
          </Link>
        </div>
      )}

      {/* Split-pane classroom */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Theater video player + controls */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-4 sm:p-5 space-y-4">
            <VideoPlayer
              key={activeLecture.id}
              videoUrl={activeLecture.videoUrl}
              title={activeLecture.title}
            />

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-1">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Lesson {activeIndex + 1} of {lectures.length}
                  {activeLecture.durationMinutes
                    ? ` · ${activeLecture.durationMinutes} min`
                    : ""}
                </p>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                  {activeLecture.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={handleToggleComplete}
                disabled={isPending}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors min-h-10 shrink-0 ${
                  isCompleted
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                    : "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                }`}
              >
                {isPending && (
                  <LoadingSpinner
                    size="xs"
                    variant={isCompleted ? "surface" : "inverted"}
                    decorative
                  />
                )}
                <span>{isCompleted ? "✓ Completed" : "Mark as Complete"}</span>
              </button>
            </div>

            {activeLecture.description && (
              <p className="text-sm text-gray-600 dark:text-neutral-300 leading-relaxed border-t border-gray-100 dark:border-neutral-800 pt-4">
                {activeLecture.description}
              </p>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-neutral-800">
              <button
                type="button"
                disabled={activeIndex <= 0}
                onClick={() => setActiveId(lectures[activeIndex - 1].id)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-neutral-700 text-xs font-medium text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900 disabled:opacity-40"
              >
                ← Previous Lesson
              </button>
              <button
                type="button"
                disabled={activeIndex >= lectures.length - 1}
                onClick={() => setActiveId(lectures[activeIndex + 1].id)}
                className="px-4 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold hover:bg-gray-700 dark:hover:bg-neutral-200 disabled:opacity-40"
              >
                Next Lesson →
              </button>
            </div>
          </div>
        </div>

        {/* Right: Curriculum sidebar */}
        <aside className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 overflow-hidden lg:sticky lg:top-20">
          <div className="px-4 py-3.5 border-b border-gray-100 dark:border-neutral-800">
            <h2 className="text-sm font-bold text-gray-900 dark:text-white">
              Course Playlist
            </h2>
            <p className="text-[11px] text-gray-500 dark:text-neutral-400">
              Select a lesson to watch
            </p>
          </div>

          <ol className="divide-y divide-gray-100 dark:divide-neutral-900 max-h-[65vh] overflow-y-auto">
            {lectures.map((lecture, idx) => {
              const isActive = lecture.id === activeLecture.id;
              const done = completedIds.includes(lecture.id);

              return (
                <li key={lecture.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(lecture.id)}
                    className={`w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                      isActive
                        ? "bg-indigo-50/80 dark:bg-indigo-950/30"
                        : "hover:bg-gray-50 dark:hover:bg-neutral-900/60"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 ${
                        done
                          ? "bg-emerald-500 text-white"
                          : isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300"
                      }`}
                    >
                      {done ? "✓" : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-semibold leading-snug ${
                          isActive
                            ? "text-indigo-700 dark:text-indigo-300"
                            : "text-gray-800 dark:text-neutral-200"
                        }`}
                      >
                        {lecture.title}
                      </p>
                      {lecture.durationMinutes && (
                        <p className="text-[10px] font-mono text-gray-400 dark:text-neutral-500 mt-1">
                          {lecture.durationMinutes} min
                        </p>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
