"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createReplyAction, upvoteDiscussionAction } from "@/actions/portal";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";
import type { ActionResult, DiscussionDetail, DiscussionReplyItem } from "@/types";

interface DiscussionThreadProps {
  initialDiscussion: DiscussionDetail;
  isAuthenticated: boolean;
}

const initialReplyState: ActionResult<DiscussionReplyItem> = { success: false };

export function DiscussionThread({
  initialDiscussion,
  isAuthenticated,
}: DiscussionThreadProps) {
  const { showToast } = useToast();
  const [discussion, setDiscussion] = useState(initialDiscussion);
  const [replies, setReplies] = useState<DiscussionReplyItem[]>(
    initialDiscussion.threadReplies
  );
  const [upvoting, setUpvoting] = useState(false);

  const [state, formAction, isPending] = useActionState(
    async (prev: ActionResult<DiscussionReplyItem>, fd: FormData) => {
      const res = await createReplyAction(discussion.id, prev, fd);
      if (res.success && res.data) {
        setReplies((curr) => [...curr, res.data!]);
        showToast("Reply posted!", "success");
      }
      return res;
    },
    initialReplyState
  );

  async function handleUpvote() {
    if (!isAuthenticated) {
      showToast("Please sign in to upvote.", "info");
      return;
    }
    setUpvoting(true);
    const res = await upvoteDiscussionAction(discussion.id);
    setUpvoting(false);

    if (!res.success || !res.data) {
      showToast(res.error ?? "Failed to update upvote.", "error");
      return;
    }
    setDiscussion((curr) => ({ ...curr, ...res.data! }));
  }

  return (
    <section className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/community"
        className="inline-block text-xs font-medium text-gray-500 dark:text-neutral-400 hover:text-indigo-600 dark:hover:text-indigo-400"
      >
        ← Back to Community
      </Link>

      {/* Main Post */}
      <article className="bg-white dark:bg-neutral-950 rounded-3xl border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-700 dark:bg-neutral-900 dark:text-neutral-300">
            {discussion.category}
          </span>
          {discussion.isSolved && (
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              ✓ Solved
            </span>
          )}
          <span className="text-xs text-gray-400 dark:text-neutral-500">
            {discussion.time}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-snug">
          {discussion.title}
        </h1>

        {discussion.body && (
          <p className="text-sm text-gray-600 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
            {discussion.body}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xs font-bold">
              {discussion.avatar}
            </div>
            <div className="text-xs">
              <p className="font-semibold text-gray-900 dark:text-white">
                {discussion.author}
              </p>
              {discussion.courseTitle && (
                <Link
                  href={discussion.courseLink || "/courses"}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Course: {discussion.courseTitle}
                </Link>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleUpvote}
            disabled={upvoting}
            aria-pressed={discussion.userHasUpvoted}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border transition-colors ${
              discussion.userHasUpvoted
                ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-700"
                : "border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-900 text-gray-700 dark:text-neutral-200"
            }`}
          >
            {upvoting ? (
              <LoadingSpinner size="xs" variant="surface" decorative />
            ) : (
              <span>▲</span>
            )}
            <span>{discussion.upvotes} Upvotes</span>
          </button>
        </div>
      </article>

      {/* Replies */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">
          Replies ({replies.length})
        </h2>

        {replies.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-neutral-500 bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-6 text-center">
            No replies yet. Be the first to help!
          </p>
        ) : (
          replies.map((reply) => (
            <div
              key={reply.id}
              className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-[10px] font-bold">
                    {reply.authorAvatar}
                  </div>
                  <span className="text-xs font-semibold text-gray-900 dark:text-white">
                    {reply.authorName}
                  </span>
                </div>
                <span className="text-[11px] text-gray-400 dark:text-neutral-500">
                  {reply.time}
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
                {reply.body}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Reply Composer */}
      {isAuthenticated ? (
        <form
          action={formAction}
          className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 space-y-3"
        >
          <label
            htmlFor="reply-body"
            className="block text-xs font-semibold text-gray-700 dark:text-neutral-300"
          >
            Add a Reply
          </label>
          {!state.success && state.error && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {state.error}
            </p>
          )}
          <textarea
            id="reply-body"
            name="body"
            required
            minLength={2}
            rows={3}
            placeholder="Write your answer or follow-up…"
            className="w-full px-3.5 py-2.5 text-sm border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-60"
            >
              {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
              <span>{isPending ? "Posting…" : "Post Reply"}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-5 text-center">
          <Link
            href="/auth"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Sign in to join the conversation →
          </Link>
        </div>
      )}
    </section>
  );
}
