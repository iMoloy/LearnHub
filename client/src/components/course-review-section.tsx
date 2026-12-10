"use client";

import { useActionState, useState } from "react";
import { createCourseReviewAction } from "@/actions/portal";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";
import type { ActionResult, CourseReview } from "@/types";

interface CourseReviewSectionProps {
  courseId: number;
  initialReviews: CourseReview[];
  avgRating: number | null;
  canReview: boolean;
}

const initialState: ActionResult<CourseReview> = { success: false };

export function CourseReviewSection({
  courseId,
  initialReviews,
  avgRating,
  canReview,
}: CourseReviewSectionProps) {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<CourseReview[]>(initialReviews);
  const [rating, setRating] = useState(5);

  const [state, formAction, isPending] = useActionState(
    async (prev: ActionResult<CourseReview>, fd: FormData) => {
      const res = await createCourseReviewAction(courseId, prev, fd);
      if (res.success && res.data) {
        setReviews((curr) => {
          const withoutSame = curr.filter((r) => r.id !== res.data!.id);
          return [res.data!, ...withoutSame];
        });
        showToast("Thanks for sharing your course review!", "success");
      }
      return res;
    },
    initialState
  );

  return (
    <section className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Student Reviews
          </h2>
          <p className="text-xs text-gray-500 dark:text-neutral-400">
            {reviews.length === 0
              ? "No reviews yet"
              : `${avgRating ?? 5} average rating across ${reviews.length} review${
                  reviews.length === 1 ? "" : "s"
                }`}
          </p>
        </div>
      </div>

      {canReview && (
        <form
          action={formAction}
          className="p-4 rounded-xl bg-gray-50 dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-gray-700 dark:text-neutral-200">
              Leave or update your review
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className={`text-base transition-transform hover:scale-110 ${
                    star <= rating
                      ? "text-amber-500"
                      : "text-gray-300 dark:text-neutral-700"
                  }`}
                >
                  ★
                </button>
              ))}
              <input type="hidden" name="rating" value={rating} />
            </div>
          </div>

          {!state.success && state.error && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {state.error}
            </p>
          )}

          <textarea
            name="comment"
            rows={2}
            required
            minLength={5}
            placeholder="Share what you liked or learned from this course…"
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 dark:border-neutral-700 bg-white dark:bg-black text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-60"
            >
              {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
              <span>{isPending ? "Saving…" : "Post Review"}</span>
            </button>
          </div>
        </form>
      )}

      {reviews.length > 0 && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-xl border border-gray-100 dark:border-neutral-800/80 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-[10px] font-bold">
                    {r.userName.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold text-gray-900 dark:text-white">
                    {r.userName}
                  </span>
                </div>
                <span className="text-xs text-amber-500 font-semibold">
                  {"★".repeat(r.rating)}
                  <span className="text-gray-300 dark:text-neutral-700">
                    {"★".repeat(5 - r.rating)}
                  </span>
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-neutral-300 leading-relaxed">
                {r.comment}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
