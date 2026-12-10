"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  deleteDiscussionAction,
  moderateDiscussionAction,
} from "@/actions/admin";
import { useToast } from "@/components/toast-provider";
import type { Discussion } from "@/types";

export function AdminCommunityModeration({
  initialDiscussions,
}: {
  initialDiscussions: Discussion[];
}) {
  const { showToast } = useToast();
  const [items, setItems] = useState(initialDiscussions);
  const [isPending, startTransition] = useTransition();

  function handleModerate(
    id: number,
    patch: { isPinned?: boolean; isSolved?: boolean }
  ) {
    startTransition(async () => {
      const res = await moderateDiscussionAction(id, patch);
      if (!res.success || !res.data) {
        showToast(res.error ?? "Failed to update thread.", "error");
        return;
      }
      setItems((curr) =>
        curr.map((d) => (d.id === id ? { ...d, ...res.data! } : d))
      );
      showToast("Thread updated.", "success");
    });
  }

  function handleDelete(id: number) {
    startTransition(async () => {
      const res = await deleteDiscussionAction(id);
      if (!res.success) {
        showToast(res.error ?? "Failed to delete thread.", "error");
        return;
      }
      setItems((curr) => curr.filter((d) => d.id !== id));
      showToast("Discussion deleted.", "success");
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Community Moderation
        </h1>
        <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
          Pin announcements, mark questions as solved, or remove off-topic threads.
        </p>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 dark:bg-neutral-900 text-gray-600 dark:text-neutral-300">
                  {item.category}
                </span>
                {item.isPinned && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    Pinned
                  </span>
                )}
                {item.isSolved && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Solved
                  </span>
                )}
              </div>
              <Link
                href={`/community/${item.id}`}
                className="text-sm font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 truncate block"
              >
                {item.title}
              </Link>
              <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
                by {item.author} · {item.upvotes} upvotes · {item.replies} replies
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  handleModerate(item.id, { isPinned: !item.isPinned })
                }
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-900"
              >
                {item.isPinned ? "Unpin" : "Pin"}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  handleModerate(item.id, { isSolved: !item.isSolved })
                }
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-900"
              >
                {item.isSolved ? "Unmark Solved" : "Mark Solved"}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(item.id)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
