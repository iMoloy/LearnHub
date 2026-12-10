"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { enrollCourseAction } from "@/actions/portal";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";

interface CourseEnrollActionsProps {
  courseId: number;
  courseTitle: string;
  price: number;
  discountedPrice: number | null;
  isAuthenticated: boolean;
  isEnrolled: boolean;
  completedCount: number;
  totalLectures: number;
}

export function CourseEnrollActions({
  courseId,
  courseTitle,
  price,
  discountedPrice,
  isAuthenticated,
  isEnrolled,
  completedCount,
  totalLectures,
}: CourseEnrollActionsProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const finalPrice = discountedPrice ?? price;
  const isFree = finalPrice === 0;

  function handleEnroll() {
    startTransition(async () => {
      const res = await enrollCourseAction(courseId);
      if (!res.success) {
        showToast(res.error ?? "Failed to enroll.", "error");
        return;
      }
      setCheckoutOpen(false);
      showToast("Enrolled! Welcome to the classroom.", "success");
      router.push(`/courses/${courseId}/learn`);
    });
  }

  if (isEnrolled) {
    const percent =
      totalLectures > 0 ? Math.round((completedCount / totalLectures) * 100) : 0;
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/courses/${courseId}/learn`}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-xl transition-colors min-h-11"
        >
          <span>{percent > 0 ? "Continue Learning" : "Enter Classroom"}</span>
          <span aria-hidden="true">→</span>
        </Link>
        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-full">
          Enrolled · {percent}% complete
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/auth"
          className="inline-flex items-center justify-center px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-xl transition-colors min-h-11"
        >
          Sign In to Enroll {isFree ? "(Free)" : `($${finalPrice.toFixed(2)})`}
        </Link>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => (isFree ? handleEnroll() : setCheckoutOpen(true))}
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-xl transition-colors min-h-11 disabled:opacity-60"
      >
        {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
        <span>
          {isPending
            ? "Enrolling…"
            : isFree
            ? "Enroll Free & Start Learning"
            : `Enroll Now — $${finalPrice.toFixed(2)}`}
        </span>
      </button>

      {checkoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => !isPending && setCheckoutOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-neutral-950 border border-gray-200 dark:border-neutral-800 p-6 shadow-2xl">
            <h2
              id="checkout-modal-title"
              className="text-base font-bold text-gray-900 dark:text-white"
            >
              Confirm Course Enrollment
            </h2>
            <p className="text-xs text-gray-500 dark:text-neutral-400 mt-1">
              Instant simulated checkout for LearnHub demo mode.
            </p>

            <div className="my-4 p-4 rounded-xl bg-gray-50 dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 dark:text-neutral-400">Course</span>
                <span className="font-semibold text-gray-900 dark:text-white text-right">
                  {courseTitle}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 dark:text-neutral-400">Access</span>
                <span className="text-gray-700 dark:text-neutral-300">
                  Full curriculum + Certificate
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-gray-200 dark:border-neutral-800">
                <span className="font-semibold text-gray-700 dark:text-neutral-200">
                  Total
                </span>
                <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                  ${finalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setCheckoutOpen(false)}
                className="px-4 py-2 text-xs font-medium rounded-xl border border-gray-200 dark:border-neutral-700 text-gray-600 dark:text-neutral-300 hover:bg-gray-50 dark:hover:bg-neutral-900"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleEnroll}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-60"
              >
                {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
                <span>{isPending ? "Processing…" : "Complete Enrollment"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
