"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { LoadingSpinner } from "@/components/loading-spinner";
import type { ActionResult, Course } from "@/types";

interface CourseFormProps {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  course?: Course;
  submitLabel?: string;
}

const initialState: ActionResult = { success: false };

const CATEGORY_OPTIONS = [
  "Web Development",
  "UI/UX Design",
  "Databases",
  "DevOps",
  "Backend & APIs",
  "Data & Python",
  "Security",
  "General",
];

export function CourseForm({
  action,
  course,
  submitLabel = "Save course",
}: CourseFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [thumbnailUrl, setThumbnailUrl] = useState(course?.thumbnailUrl ?? "");
  const [previewError, setPreviewError] = useState(false);

  const showPreview = thumbnailUrl.startsWith("https://") && !previewError;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {!state.success && state.error && (
        <div
          role="alert"
          className="px-4 py-3 bg-red-50 dark:bg-rose-950/40 border border-red-100 dark:border-rose-800 rounded-lg text-sm text-red-600 dark:text-rose-300"
        >
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Title <span aria-hidden="true" className="text-red-400">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            defaultValue={course?.title}
            placeholder="e.g. Master UX Design"
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Description <span aria-hidden="true" className="text-red-400">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            defaultValue={course?.description}
            placeholder="Describe what students will learn…"
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition resize-none"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={course?.category ?? "Web Development"}
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="level"
              className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
            >
              Level
            </label>
            <select
              id="level"
              name="level"
              defaultValue={course?.level ?? "BEGINNER"}
              className="w-full px-3 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
            >
              Visibility
            </label>
            <select
              id="status"
              name="status"
              defaultValue={course?.status ?? "PUBLISHED"}
              className="w-full px-3 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="thumbnailUrl"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Thumbnail URL <span aria-hidden="true" className="text-red-400">*</span>
          </label>
          <input
            id="thumbnailUrl"
            name="thumbnailUrl"
            type="url"
            required
            value={thumbnailUrl}
            onChange={(e) => {
              setThumbnailUrl(e.target.value);
              setPreviewError(false);
            }}
            placeholder="https://i.ytimg.com/vi/…/hqdefault.jpg"
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
          />
          {showPreview && (
            <div className="mt-2.5 flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbnailUrl}
                alt="Thumbnail preview"
                onError={() => setPreviewError(true)}
                className="w-28 h-16 object-cover rounded"
              />
              <span className="text-xs text-gray-500 dark:text-neutral-400">
                Live thumbnail preview
              </span>
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="price"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Price ($) <span aria-hidden="true" className="text-red-400">*</span>
          </label>
          <input
            id="price"
            name="price"
            type="number"
            required
            min="0"
            step="0.01"
            defaultValue={course?.price}
            placeholder="52.00"
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
          />
        </div>

        <div>
          <label
            htmlFor="discountPercent"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Discount (%)
          </label>
          <input
            id="discountPercent"
            name="discountPercent"
            type="number"
            min="0"
            max="100"
            defaultValue={course?.discountPercent ?? ""}
            placeholder="20"
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
          />
        </div>

        <div>
          <label
            htmlFor="instructorName"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Instructor name
          </label>
          <input
            id="instructorName"
            name="instructorName"
            type="text"
            defaultValue={course?.instructorName ?? ""}
            placeholder="Eichiro D. Lucky"
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
          />
        </div>

        <div>
          <label
            htmlFor="duration"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Duration
          </label>
          <input
            id="duration"
            name="duration"
            type="text"
            defaultValue={course?.duration ?? ""}
            placeholder="8hr 30min"
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="learningOutcomes"
            className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1.5"
          >
            Learning Outcomes (one per line)
          </label>
          <textarea
            id="learningOutcomes"
            name="learningOutcomes"
            rows={3}
            defaultValue={course?.learningOutcomes?.join("\n") ?? ""}
            placeholder={"Build responsive layouts with Tailwind CSS\nDeploy full-stack Next.js apps"}
            className="w-full px-4 py-2.5 text-base sm:text-sm border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-300 dark:placeholder-neutral-600 transition resize-none"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-lg disabled:opacity-60 disabled:cursor-not-allowed transition-colors min-h-11"
        >
          {isPending && <LoadingSpinner size="xs" variant="inverted" decorative />}
          <span>{isPending ? "Saving…" : submitLabel}</span>
        </button>
        <Link
          href="/admin"
          className="px-6 py-2.5 border border-gray-200 dark:border-neutral-700 text-gray-600 dark:text-neutral-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-neutral-900 transition-colors min-h-11 flex items-center"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
