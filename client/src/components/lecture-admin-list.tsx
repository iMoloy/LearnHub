"use client";

import { useState } from "react";
import type { Lecture } from "@/types";
import {
  deleteLectureAction,
  reorderLecturesAction,
  updateLectureAction,
} from "@/actions/lecture";
import { LectureFormInline } from "@/components/lecture-form-inline";
import { LoadingSpinner } from "@/components/loading-spinner";

interface LectureAdminListProps {
  lectures: Lecture[];
  courseId: number;
}

export function LectureAdminList({ lectures, courseId }: LectureAdminListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [reordering, setReordering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (lectures.length === 0) {
    return (
      <p className="text-sm text-gray-400 dark:text-neutral-500 py-2">
        No lectures yet. Add one below.
      </p>
    );
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= lectures.length) return;

    setReordering(true);
    setError(null);

    const nextOrder = [...lectures];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIndex, 0, moved);

    const result = await reorderLecturesAction(
      courseId,
      nextOrder.map((l) => l.id)
    );
    if (!result.success) {
      setError(result.error ?? "Failed to reorder lectures.");
    }
    setReordering(false);
  }

  return (
    <div className="space-y-3">
      {error && (
        <div
          role="alert"
          className="px-4 py-2.5 bg-red-50 dark:bg-rose-950/40 border border-red-100 dark:border-rose-800 rounded-lg text-xs text-red-600 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {reordering && (
        <div
          role="status"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-medium text-gray-600 dark:text-neutral-300"
        >
          <LoadingSpinner size="xs" variant="surface" decorative />
          <span>Updating lecture order…</span>
        </div>
      )}

      <ol className="space-y-3">
        {lectures.map((lecture, index) => {
          const isEditing = editingId === lecture.id;
          const boundUpdate = updateLectureAction.bind(null, lecture.id, courseId);

          return (
            <li
              key={lecture.id}
              className="border border-gray-100 dark:border-neutral-800 rounded-lg overflow-hidden"
            >
              {/* Header row */}
              <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-neutral-900/70">
                <span className="text-xs font-semibold text-gray-400 dark:text-neutral-500 w-5 flex-shrink-0">
                  {index + 1}
                </span>
                <span className="flex-1 text-sm font-medium text-gray-800 dark:text-neutral-200 truncate">
                  {lecture.title}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={reordering || index === 0}
                    aria-label={`Move "${lecture.title}" up`}
                    title="Move up"
                    className="text-xs text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white px-2 py-1 rounded border border-gray-200 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800 disabled:opacity-35 transition-colors"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={reordering || index === lectures.length - 1}
                    aria-label={`Move "${lecture.title}" down`}
                    title="Move down"
                    className="text-xs text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white px-2 py-1 rounded border border-gray-200 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800 disabled:opacity-35 transition-colors"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : lecture.id)}
                    className="text-xs text-gray-500 dark:text-neutral-300 hover:text-gray-900 dark:hover:text-white px-2.5 py-1 rounded border border-gray-200 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800 transition-colors"
                  >
                    {isEditing ? "Cancel" : "Edit"}
                  </button>
                  <DeleteLectureButton
                    lectureId={lecture.id}
                    courseId={courseId}
                    lectureTitle={lecture.title}
                    onError={(msg) => setError(msg)}
                  />
                </div>
              </div>

              {/* Edit form */}
              {isEditing && (
                <div className="px-4 py-4 border-t border-gray-100 dark:border-neutral-800 bg-white dark:bg-black">
                  <LectureFormInline
                    action={async (prev, fd) => {
                      const result = await boundUpdate(prev, fd);
                      if (result?.success !== false) setEditingId(null);
                      return result;
                    }}
                    submitLabel="Update lecture"
                    defaultValues={{
                      title: lecture.title,
                      description: lecture.description,
                      videoUrl: lecture.videoUrl,
                      position: lecture.position,
                    }}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function DeleteLectureButton({
  lectureId,
  courseId,
  lectureTitle,
  onError,
}: {
  lectureId: number;
  courseId: number;
  lectureTitle: string;
  onError: (msg: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    try {
      const result = await deleteLectureAction(lectureId, courseId);
      if (!result.success) {
        onError(result.error ?? `Failed to delete "${lectureTitle}".`);
        setConfirming(false);
      }
    } finally {
      setLoading(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="inline-flex items-center gap-1 text-xs text-white bg-red-500 hover:bg-red-600 px-2 py-1 rounded disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <>
              <LoadingSpinner size="xs" variant="danger" decorative />
              <span>Deleting…</span>
            </>
          ) : (
            "Confirm"
          )}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={loading}
          className="text-xs text-gray-500 dark:text-neutral-400 px-2 py-1 rounded border border-gray-200 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800 transition-colors"
        >
          No
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="text-xs text-red-500 hover:text-red-700 dark:text-rose-400 dark:hover:text-rose-300 px-2.5 py-1 rounded border border-red-100 dark:border-rose-900/60 hover:bg-red-50 dark:hover:bg-rose-950/30 transition-colors"
    >
      Delete
    </button>
  );
}
